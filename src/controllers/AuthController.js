
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { pool } = require('../config/database');

class AuthController {
    static async login(req, res) {
        try {
            const { email, senha } = req.body;

            if (!email || !senha) {
                return res.status(400).json({
                    erro: 'Informe e-mail e senha.'
                });
            }

            const [usuarios] = await pool.query(
                `SELECT id, nome, email, senha_hash, perfil
                 FROM usuarios
                 WHERE email = ?`,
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
                    String(senha),
                    usuario.senha_hash
                );
            } else {
                const hashAntigo = crypto
                    .createHash('sha256')
                    .update(String(senha))
                    .digest('hex');

                senhaValida = hashAntigo === usuario.senha_hash;

                if (senhaValida) {
                    const novoHash = await bcrypt.hash(
                        String(senha),
                        10
                    );

                    await pool.query(
                        `UPDATE usuarios
                         SET senha_hash = ?
                         WHERE id = ?`,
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
                throw new Error('JWT_SECRET não configurado.');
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
                erro: 'Erro interno ao realizar login.'
            });
        }
    }
}

module.exports = AuthController;
