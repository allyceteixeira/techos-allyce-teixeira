
const { pool } = require('../config/database');
const Cliente = require('../models/Cliente');

class ClienteController {

    // LISTAR CLIENTES
    static async listar(req, res) {
        try {
            const [rows] = await pool.query(
                'SELECT * FROM clientes ORDER BY id DESC'
            );
            return res.json(rows);
        } catch (erro) {
            console.error('Erro ao listar clientes:', erro);
            return res.status(500).json({
                erro: 'Erro interno ao buscar clientes.'
            });
        }
    }

    // CADASTRAR CLIENTE
    static async criar(req, res) {
        try {
            const cliente = new Cliente(req.body);
            const erros = cliente.validar();

            if (erros.length > 0) {
                return res.status(400).json({ erros });
            }

            const [resultado] = await pool.query(
                `INSERT INTO clientes
                (nome, cpf_cnpj, telefone, email, endereco)
                VALUES (?, ?, ?, ?, ?)`,
                [
                    cliente.nome,
                    cliente.cpfCnpj,
                    cliente.telefone,
                    cliente.email,
                    cliente.endereco
                ]
            );

            cliente.id = resultado.insertId;

            return res.status(201).json({
                mensagem: 'Cliente cadastrado com sucesso!',
                cliente
            });

        } catch (erro) {
            console.error('Erro ao criar cliente:', erro);

            if (erro.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({
                    erro: 'Já existe um cliente com este CPF/CNPJ.'
                });
            }

            return res.status(500).json({
                erro: 'Erro interno ao cadastrar cliente.'
            });
        }
    }

    // EDITAR CLIENTE
    static async atualizar(req, res) {
        try {
            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    erro: 'ID do cliente inválido.'
                });
            }

            const [existente] = await pool.query(
                'SELECT * FROM clientes WHERE id = ?',
                [id]
            );

            if (existente.length === 0) {
                return res.status(404).json({
                    erro: 'Cliente não encontrado.'
                });
            }

            const dados = {
                ...existente[0],
                ...req.body
            };

            const cliente = new Cliente(dados);
            const erros = cliente.validar();

            if (erros.length > 0) {
                return res.status(400).json({ erros });
            }

            await pool.query(
                `UPDATE clientes
                 SET nome = ?, cpf_cnpj = ?, telefone = ?,
                     email = ?, endereco = ?
                 WHERE id = ?`,
                [
                    cliente.nome,
                    cliente.cpfCnpj,
                    cliente.telefone,
                    cliente.email,
                    cliente.endereco,
                    id
                ]
            );

            return res.json({
                mensagem: 'Cliente atualizado com sucesso!',
                cliente: {
                    id,
                    nome: cliente.nome,
                    cpfCnpj: cliente.cpfCnpj,
                    telefone: cliente.telefone,
                    email: cliente.email,
                    endereco: cliente.endereco
                }
            });

        } catch (erro) {
            console.error('Erro ao atualizar cliente:', erro);

            if (erro.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({
                    erro: 'Já existe outro cliente com este CPF/CNPJ.'
                });
            }

            return res.status(500).json({
                erro: 'Erro interno ao atualizar cliente.'
            });
        }
    }

    // EXCLUIR CLIENTE
    static async excluir(req, res) {
        try {
            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    erro: 'ID do cliente inválido.'
                });
            }

            const [resultado] = await pool.query(
                'DELETE FROM clientes WHERE id = ?',
                [id]
            );

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    erro: 'Cliente não encontrado.'
                });
            }

            return res.json({
                mensagem: 'Cliente excluído com sucesso!'
            });

        } catch (erro) {
            console.error('Erro ao excluir cliente:', erro);

            if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
                return res.status(409).json({
                    erro: 'Não é possível excluir este cliente porque ele possui registros vinculados, como equipamentos ou ordens de serviço.'
                });
            }

            return res.status(500).json({
                erro: 'Erro interno ao excluir cliente.'
            });
        }
    }
}

module.exports = ClienteController;
