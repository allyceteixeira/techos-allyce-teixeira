const express = require('express');
const router = express.Router();

const UsuarioController = require('../controllers/UsuarioController');
const autenticarToken = require('../middleware/authMiddleware');
const autorizarPerfil = require('../middleware/autorizarPerfil');

// Todas as rotas exigem login
router.use(autenticarToken);

// Somente ADMIN pode gerenciar usuários
router.use(autorizarPerfil('ADMIN'));

// LISTAR USUÁRIOS
router.get('/', UsuarioController.listar);

// CADASTRAR USUÁRIO
router.post('/', UsuarioController.criar);

// EDITAR USUÁRIO
router.put('/:id', UsuarioController.atualizar);

// EXCLUIR USUÁRIO
router.delete('/:id', UsuarioController.excluir);

module.exports = router;