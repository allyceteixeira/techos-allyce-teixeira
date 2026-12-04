
const express = require('express');
const router = express.Router();

const ClienteController = require('../controllers/ClienteController');
const autenticarToken = require('../middleware/authMiddleware');
const autorizarPerfil = require('../middleware/autorizarPerfil');

// Todas as rotas exigem login
router.use(autenticarToken);

// LISTAR CLIENTES
router.get('/', ClienteController.listar);

// CADASTRAR CLIENTE
router.post(
    '/',
    autorizarPerfil('ADMIN', 'ATENDENTE'),
    ClienteController.criar
);

// ATUALIZAR CLIENTE
router.put(
    '/:id',
    autorizarPerfil('ADMIN', 'ATENDENTE'),
    ClienteController.atualizar
);

// EXCLUIR CLIENTE
router.delete(
    '/:id',
    autorizarPerfil('ADMIN', 'ATENDENTE'),
    ClienteController.excluir
);

module.exports = router;
