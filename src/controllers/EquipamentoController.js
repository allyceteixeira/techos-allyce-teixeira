
const { pool } = require('../config/database');
const Equipamento = require('../models/Equipamento');

class EquipamentoController {

    // LISTAR EQUIPAMENTOS
    static async listar(req, res) {
        try {
            const [rows] = await pool.query(`
                SELECT
                    e.*,
                    c.nome AS cliente_nome
                FROM equipamentos e
                INNER JOIN clientes c ON e.cliente_id = c.id
                ORDER BY e.id DESC
            `);

            return res.json(rows);

        } catch (erro) {
            console.error('Erro ao listar equipamentos:', erro);
            return res.status(500).json({
                erro: 'Erro ao buscar equipamentos.'
            });
        }
    }

    // BUSCAR EQUIPAMENTO POR ID
    static async buscarPorId(req, res) {
        try {
            const id = Number(req.params.id);

            const [rows] = await pool.query(
                'SELECT * FROM equipamentos WHERE id = ?',
                [id]
            );

            if (!rows.length) {
                return res.status(404).json({
                    erro: 'Equipamento não encontrado.'
                });
            }

            return res.json(rows[0]);

        } catch (erro) {
            console.error(erro);
            return res.status(500).json({
                erro: 'Erro ao buscar equipamento.'
            });
        }
    }

    // CADASTRAR EQUIPAMENTO
    static async criar(req, res) {
        try {
            const equipamento = new Equipamento(req.body);
            const erros = equipamento.validar();

            if (erros.length) {
                return res.status(400).json({ erros });
            }

            const [resultado] = await pool.query(
                `INSERT INTO equipamentos
                (cliente_id, tipo, marca, modelo, numero_serie, observacoes)
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    equipamento.clienteId,
                    equipamento.tipo,
                    equipamento.marca,
                    equipamento.modelo,
                    equipamento.numeroSerie,
                    equipamento.observacoes
                ]
            );

            return res.status(201).json({
                mensagem: 'Equipamento cadastrado com sucesso!',
                id: resultado.insertId
            });

        } catch (erro) {
            console.error(erro);
            return res.status(500).json({
                erro: 'Erro ao cadastrar equipamento.'
            });
        }
    }

    // ATUALIZAR EQUIPAMENTO
    static async atualizar(req, res) {
        try {
            const id = Number(req.params.id);

            const [existente] = await pool.query(
                'SELECT * FROM equipamentos WHERE id = ?',
                [id]
            );

            if (!existente.length) {
                return res.status(404).json({
                    erro: 'Equipamento não encontrado.'
                });
            }

            const dados = {
                clienteId: req.body.clienteId ?? existente[0].cliente_id,
                tipo: req.body.tipo ?? existente[0].tipo,
                marca: req.body.marca ?? existente[0].marca,
                modelo: req.body.modelo ?? existente[0].modelo,
                numeroSerie: req.body.numeroSerie ?? existente[0].numero_serie,
                observacoes: req.body.observacoes ?? existente[0].observacoes
            };

            const equipamento = new Equipamento(dados);
            const erros = equipamento.validar();

            if (erros.length) {
                return res.status(400).json({ erros });
            }

            await pool.query(
                `UPDATE equipamentos
                SET cliente_id = ?, tipo = ?, marca = ?,
                    modelo = ?, numero_serie = ?, observacoes = ?
                WHERE id = ?`,
                [
                    equipamento.clienteId,
                    equipamento.tipo,
                    equipamento.marca,
                    equipamento.modelo,
                    equipamento.numeroSerie,
                    equipamento.observacoes,
                    id
                ]
            );

            return res.json({
                mensagem: 'Equipamento atualizado com sucesso!'
            });

        } catch (erro) {
            console.error(erro);
            return res.status(500).json({
                erro: 'Erro ao atualizar equipamento.'
            });
        }
    }

    // EXCLUIR EQUIPAMENTO
    static async excluir(req, res) {
        try {
            const id = Number(req.params.id);

            const [resultado] = await pool.query(
                'DELETE FROM equipamentos WHERE id = ?',
                [id]
            );

            if (!resultado.affectedRows) {
                return res.status(404).json({
                    erro: 'Equipamento não encontrado.'
                });
            }

            return res.json({
                mensagem: 'Equipamento excluído com sucesso!'
            });

        } catch (erro) {
            console.error(erro);
            return res.status(500).json({
                erro: 'Erro ao excluir equipamento.'
            });
        }
    }
}

module.exports = EquipamentoController;
