
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');
const Usuario = require('../models/Usuario');

class UsuarioController {

    static gerarHashSenha(senha) {
        return bcrypt.hashSync(senha, 10);
    }

    // LOGIN
    static async login(req, res) {
        try {
            const { email, senha } = req.body;

            if (!email || !senha) {
                return res.status(400).json({
                    erro: 'Informe o e-mail e a senha.'
                });
            }

            const [usuarios] = await pool.query(
                'SELECT * FROM usuarios WHERE email = ?',
                [email.trim()]
            );

            if (usuarios.length === 0) {
                return res.status(401).json({
                    erro: 'E-mail ou senha inválidos.'
                });
            }

            const usuario = usuarios[0];

            let senhaValida = false;

            if (usuario.senha_hash.startsWith('$2')) {
                senhaValida = await bcrypt.compare(
                    senha,
                    usuario.senha_hash
                );
            } else {
                const hashAntigo = crypto
                    .createHash('sha256')
                    .update(senha)
                    .digest('hex');

                senhaValida = hashAntigo === usuario.senha_hash;

                // Migração automática do hash antigo
                if (senhaValida) {
                    const novoHash = await bcrypt.hash(senha, 10);

                    await pool.query(
                        'UPDATE usuarios SET senha_hash = ? WHERE id = ?',
                        [novoHash, usuario.id]
                    );
                }
            }

            if (!senhaValida) {
                return res.status(401).json({
                    erro: 'E-mail ou senha inválidos.'
                });
            }

            if (!process.env.JWT_SECRET) {
                throw new Error('JWT_SECRET não configurado no .env');
            }

            const token = jwt.sign(
                {
                    id: usuario.id,
                    perfil: usuario.perfil
                },
                process.env.JWT_SECRET,
                { expiresIn: '8h' }
            );

            return res.json({
                mensagem: 'Login realizado com sucesso!',
                token,
                usuario: {
                    id: usuario.id,
                    nome: usuario.nome,
                    email: usuario.email,
                    perfil: usuario.perfil
                }
            });

        } catch (erro) {
            console.error('Erro no login:', erro);

            return res.status(500).json({
                erro: 'Erro ao realizar login.'
            });
        }
    }

    // LISTAR
    static async listar(req, res) {
        try {
            const [rows] = await pool.query(
                `SELECT id, nome, email, perfil, criado_em
                 FROM usuarios ORDER BY id DESC`
            );

            return res.json(rows);

        } catch (erro) {
            console.error(erro);
            return res.status(500).json({
                erro: 'Erro ao buscar usuários.'
            });
        }
    }

    // CADASTRAR
    static async criar(req, res) {
        try {
            const { nome, email, senha, perfil } = req.body;

            if (!senha || String(senha).length < 4) {
                return res.status(400).json({
                    erro: 'A senha deve ter pelo menos 4 caracteres.'
                });
            }

            const usuario = new Usuario({
                nome,
                email,
                senhaHash: 'temporario',
                perfil
            });

            const erros = usuario.validar();

            if (erros.length) {
                return res.status(400).json({ erros });
            }

            const senhaHash = await bcrypt.hash(String(senha), 10);

            const [resultado] = await pool.query(
                `INSERT INTO usuarios
                (nome, email, senha_hash, perfil)
                VALUES (?, ?, ?, ?)`,
                [nome.trim(), email.trim(), senhaHash, perfil]
            );

            return res.status(201).json({
                mensagem: 'Usuário cadastrado com sucesso!',
                usuario: {
                    id: resultado.insertId,
                    nome,
                    email,
                    perfil
                }
            });

        } catch (erro) {
            console.error(erro);

            if (erro.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({
                    erro: 'Este e-mail já está cadastrado.'
                });
            }

            return res.status(500).json({
                erro: 'Erro ao cadastrar usuário.'
            });
        }
    }

    // EDITAR
    static async atualizar(req, res) {
        try {
            const { id } = req.params;
            const { nome, email, senha, perfil } = req.body;

            const usuario = new Usuario({
                nome,
                email,
                perfil
            });

            const erros = usuario.validar();

            if (erros.length) {
                return res.status(400).json({ erros });
            }

            if (senha && String(senha).length < 4) {
                return res.status(400).json({
                    erro: 'A senha deve ter pelo menos 4 caracteres.'
                });
            }

            const [existente] = await pool.query(
                'SELECT id FROM usuarios WHERE id = ?',
                [id]
            );

            if (!existente.length) {
                return res.status(404).json({
                    erro: 'Usuário não encontrado.'
                });
            }

            if (senha) {
                const senhaHash = await bcrypt.hash(String(senha), 10);

                await pool.query(
                    `UPDATE usuarios
                     SET nome = ?, email = ?, perfil = ?, senha_hash = ?
                     WHERE id = ?`,
                    [nome.trim(), email.trim(), perfil, senhaHash, id]
                );
            } else {
                await pool.query(
                    `UPDATE usuarios
                     SET nome = ?, email = ?, perfil = ?
                     WHERE id = ?`,
                    [nome.trim(), email.trim(), perfil, id]
                );
            }

            return res.json({
                mensagem: 'Usuário atualizado com sucesso!'
            });

        } catch (erro) {
            console.error(erro);

            if (erro.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({
                    erro: 'Este e-mail já está sendo utilizado.'
                });
            }

            return res.status(500).json({
                erro: 'Erro ao atualizar usuário.'
            });
        }
    }

    // EXCLUIR
    static async excluir(req, res) {
        try {
            const { id } = req.params;

            const [resultado] = await pool.query(
                'DELETE FROM usuarios WHERE id = ?',
                [id]
            );

            if (!resultado.affectedRows) {
                return res.status(404).json({
                    erro: 'Usuário não encontrado.'
                });
            }

            return res.json({
                mensagem: 'Usuário excluído com sucesso!'
            });

        } catch (erro) {
            console.error(erro);

            return res.status(500).json({
                erro: 'Erro ao excluir usuário. Verifique se existem ordens de serviço vinculadas.'
            });
        }
    }
}

module.exports = UsuarioController;
