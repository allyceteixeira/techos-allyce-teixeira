
const express = require('express');
const router = express.Router();

const OrdemServicoController = require('../controllers/OrdemServicoController');
const autenticarToken = require('../middleware/authMiddleware');
const autorizarPerfil = require('../middleware/autorizarPerfil');

// Todas as rotas exigem login
router.use(autenticarToken);

// LISTAR ORDENS
router.get('/', OrdemServicoController.listar);

// BUSCAR POR PROTOCOLO
router.get('/protocolo/:codigo', OrdemServicoController.buscarPorProtocolo);

// CADASTRAR ORDEM DE SERVIÇO
router.post(
    '/',
    autorizarPerfil('ADMIN', 'ATENDENTE'),
    OrdemServicoController.criar
);

// EDITAR ORDEM DE SERVIÇO
router.patch(
    '/:id',
    autorizarPerfil('ADMIN', 'TECNICO'),
    OrdemServicoController.atualizar
);

// EXCLUIR ORDEM DE SERVIÇO
router.delete(
    '/:id',
    autorizarPerfil('ADMIN'),
    OrdemServicoController.excluir
);

module.exports = router;
