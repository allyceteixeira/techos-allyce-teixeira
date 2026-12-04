
const express = require('express');
const router = express.Router();

const EquipamentoController = require('../controllers/EquipamentoController');
const autenticarToken = require('../middleware/authMiddleware');
const autorizarPerfil = require('../middleware/autorizarPerfil');

// Todas as rotas exigem login
router.use(autenticarToken);

// LISTAR EQUIPAMENTOS
router.get('/', EquipamentoController.listar);

// BUSCAR EQUIPAMENTO POR ID
router.get('/:id', EquipamentoController.buscarPorId);

// CADASTRAR EQUIPAMENTO
router.post(
    '/',
    autorizarPerfil('ADMIN', 'ATENDENTE'),
    EquipamentoController.criar
);

// ATUALIZAR EQUIPAMENTO
router.patch(
    '/:id',
    autorizarPerfil('ADMIN', 'ATENDENTE'),
    EquipamentoController.atualizar
);

// EXCLUIR EQUIPAMENTO
router.delete(
    '/:id',
    autorizarPerfil('ADMIN'),
    EquipamentoController.excluir
);

module.exports = router;
