
const { pool } = require('../config/database');
const OrdemServico = require('../models/OrdemServico');

class OrdemServicoController {

    // ==========================================
    // LISTAR ORDENS DE SERVIÇO
    // ==========================================

    static async listar(req, res) {
        try {
            const [rows] = await pool.query(`
                SELECT
                    os.*,
                    c.nome AS cliente_nome,
                    e.tipo AS equipamento_tipo,
                    e.marca AS equipamento_marca,
                    e.modelo AS equipamento_modelo,
                    u.nome AS tecnico_nome
                FROM ordens_servico os
                INNER JOIN clientes c ON os.cliente_id = c.id
                INNER JOIN equipamentos e ON os.equipamento_id = e.id
                LEFT JOIN usuarios u ON os.tecnico_id = u.id
                ORDER BY os.id DESC
            `);

            return res.json(rows);

        } catch (erro) {
            console.error('Erro ao listar OS:', erro);

            return res.status(500).json({
                erro: 'Erro ao buscar ordens de serviço.'
            });
        }
    }

    // ==========================================
    // BUSCAR POR PROTOCOLO
    // ==========================================

    static async buscarPorProtocolo(req, res) {
        try {
            const { codigo } = req.params;

            const [rows] = await pool.query(
                'SELECT * FROM ordens_servico WHERE protocolo = ?',
                [codigo]
            );

            if (!rows.length) {
                return res.status(404).json({
                    erro: 'Ordem de serviço não encontrada.'
                });
            }

            return res.json(rows[0]);

        } catch (erro) {
            console.error('Erro ao buscar OS:', erro);

            return res.status(500).json({
                erro: 'Erro ao buscar ordem de serviço.'
            });
        }
    }

    // ==========================================
    // CADASTRAR ORDEM DE SERVIÇO
    // ==========================================

    static async criar(req, res) {
        try {
            const os = new OrdemServico(req.body);
            const erros = os.validar();

            if (erros.length) {
                return res.status(400).json({ erros });
            }

            const [equipamentos] = await pool.query(
                `SELECT id FROM equipamentos
                 WHERE id = ? AND cliente_id = ?`,
                [os.equipamentoId, os.clienteId]
            );

            if (!equipamentos.length) {
                return res.status(400).json({
                    erro: 'O equipamento não pertence ao cliente selecionado.'
                });
            }

            const tecnicoId = os.tecnicoId
                ? Number(os.tecnicoId)
                : null;

            const [resultado] = await pool.query(
                `INSERT INTO ordens_servico (
                    protocolo,
                    cliente_id,
                    equipamento_id,
                    tecnico_id,
                    relato_defeito,
                    laudo_tecnico,
                    status,
                    valor_servico
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    os.protocolo,
                    os.clienteId,
                    os.equipamentoId,
                    tecnicoId,
                    os.relatoDefeito,
                    os.laudoTecnico || null,
                    os.status,
                    os.valorServico
                ]
            );

            return res.status(201).json({
                mensagem: 'Ordem de serviço cadastrada com sucesso!',
                id: resultado.insertId,
                protocolo: os.protocolo
            });

        } catch (erro) {
            console.error('Erro ao cadastrar OS:', erro);

            if (erro.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({
                    erro: 'Este protocolo já está cadastrado.'
                });
            }

            if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
                return res.status(400).json({
                    erro: 'Cliente, equipamento ou técnico não encontrado.'
                });
            }

            return res.status(500).json({
                erro: 'Erro interno ao cadastrar ordem de serviço.'
            });
        }
    }

    // ==========================================
    // ATUALIZAR ORDEM DE SERVIÇO COM TRANSAÇÃO
    // ==========================================

    static async atualizar(req, res) {
        let conexao;

        try {
            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    erro: 'ID inválido.'
                });
            }

            conexao = await pool.getConnection();

            await conexao.beginTransaction();

            const [rows] = await conexao.query(
                'SELECT * FROM ordens_servico WHERE id = ? FOR UPDATE',
                [id]
            );

            if (!rows.length) {
                await conexao.rollback();

                return res.status(404).json({
                    erro: 'Ordem de serviço não encontrada.'
                });
            }

            const atual = rows[0];

            const status = req.body.status ?? atual.status;

            const relato = req.body.relatoDefeito ??
                atual.relato_defeito;

            const laudo = req.body.laudoTecnico ??
                atual.laudo_tecnico;

            const tecnico = req.body.tecnicoId !== undefined
                ? (req.body.tecnicoId || null)
                : atual.tecnico_id;

            const valor = req.body.valorServico !== undefined
                ? Number(req.body.valorServico)
                : Number(atual.valor_servico);

            if (!OrdemServico.STATUS_VALIDOS.includes(status)) {
                await conexao.rollback();

                return res.status(400).json({
                    erro: 'Status inválido.'
                });
            }

            if (!Number.isFinite(valor) || valor < 0) {
                await conexao.rollback();

                return res.status(400).json({
                    erro: 'Valor do serviço inválido.'
                });
            }

            await conexao.query(
                `UPDATE ordens_servico
                 SET status = ?,
                     relato_defeito = ?,
                     laudo_tecnico = ?,
                     tecnico_id = ?,
                     valor_servico = ?
                 WHERE id = ?`,
                [
                    status,
                    relato,
                    laudo,
                    tecnico,
                    valor,
                    id
                ]
            );

            await conexao.commit();

            return res.json({
                mensagem: 'Ordem de serviço atualizada com sucesso!'
            });

        } catch (erro) {
            if (conexao) {
                try {
                    await conexao.rollback();
                } catch (erroRollback) {
                    console.error('Erro ao desfazer transação:', erroRollback);
                }
            }

            console.error('Erro ao atualizar OS:', erro);

            if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
                return res.status(400).json({
                    erro: 'Técnico não encontrado.'
                });
            }

            return res.status(500).json({
                erro: 'Erro ao atualizar ordem de serviço.'
            });

        } finally {
            if (conexao) {
                conexao.release();
            }
        }
    }

    // ==========================================
    // EXCLUIR ORDEM DE SERVIÇO
    // ==========================================

    static async excluir(req, res) {
        try {
            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    erro: 'ID inválido.'
                });
            }

            const [resultado] = await pool.query(
                'DELETE FROM ordens_servico WHERE id = ?',
                [id]
            );

            if (!resultado.affectedRows) {
                return res.status(404).json({
                    erro: 'Ordem de serviço não encontrada.'
                });
            }

            return res.json({
                mensagem: 'Ordem de serviço excluída com sucesso!'
            });

        } catch (erro) {
            console.error('Erro ao excluir OS:', erro);

            return res.status(500).json({
                erro: 'Erro ao excluir ordem de serviço.'
            });
        }
    }
}

module.exports = OrdemServicoController;
