
const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

jest.mock('../src/config/database', () => ({
    pool: {
        query: jest.fn(),
        getConnection: jest.fn()
    },
    testarConexao: jest.fn()
}));

process.env.JWT_SECRET = 'chave_teste_techos_segura_123456';

const app = require('../src/server');
const { pool } = require('../src/config/database');

const conexaoMock = {
    beginTransaction: jest.fn(),
    query: jest.fn(),
    commit: jest.fn(),
    rollback: jest.fn(),
    release: jest.fn()
};

function gerarToken(perfil = 'ADMIN') {
    return jwt.sign(
        { id: 1, perfil },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );
}

function autenticado(perfil = 'ADMIN') {
    return `Bearer ${gerarToken(perfil)}`;
}

describe('Testes da API TechOS', () => {
    beforeEach(() => {
        pool.getConnection.mockResolvedValue(conexaoMock);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    // STATUS DA API

    test('Deve retornar o status online da API', async () => {
        const resposta = await request(app).get('/api/status');

        expect(resposta.status).toBe(200);
        expect(resposta.body.status).toBe('online');
        expect(resposta.body.sistema).toBe('TechOS API');
    });

    // AUTENTICAÇÃO

    test('Deve realizar login com e-mail e senha válidos', async () => {
        const senhaHash = await bcrypt.hash('SenhaValida123', 10);

        const usuario = {
            id: 1,
            nome: 'Usuario Teste',
            email: 'teste@techos.com',
            senha_hash: senhaHash,
            perfil: 'ADMIN'
        };

        pool.query.mockResolvedValueOnce([[usuario]]);

        const resposta = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'teste@techos.com',
                senha: 'SenhaValida123'
            });

        expect(resposta.status).toBe(200);
        expect(resposta.body.token).toBeDefined();
        expect(resposta.body.usuario.email).toBe('teste@techos.com');
        expect(resposta.body.mensagem).toBe('Login realizado com sucesso!');
    });

    test('Deve rejeitar login com senha incorreta', async () => {
        const senhaHash = await bcrypt.hash('SenhaCorreta123', 10);

        pool.query.mockResolvedValueOnce([[
            {
                id: 1,
                nome: 'Usuario Teste',
                email: 'teste@techos.com',
                senha_hash: senhaHash,
                perfil: 'ADMIN'
            }
        ]]);

        const resposta = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'teste@techos.com',
                senha: 'SenhaErrada123'
            });

        expect(resposta.status).toBe(401);
        expect(resposta.body.erro).toBe('E-mail ou senha inválidos.');
        expect(resposta.body.token).toBeUndefined();
    });

    // LISTAR ORDENS

    test('Deve listar as ordens de serviço', async () => {
        const ordens = [{
            id: 1,
            protocolo: 'OS-001',
            status: 'ABERTA',
            cliente_nome: 'Cliente Teste'
        }];

        pool.query.mockResolvedValueOnce([ordens]);

        const resposta = await request(app)
            .get('/api/ordens-servico')
            .set('Authorization', autenticado());

        expect(resposta.status).toBe(200);
        expect(resposta.body).toHaveLength(1);
        expect(resposta.body[0].protocolo).toBe('OS-001');
    });

    test('Deve retornar erro ao falhar na listagem de ordens', async () => {
        pool.query.mockRejectedValueOnce(new Error('Falha no banco'));

        const resposta = await request(app)
            .get('/api/ordens-servico')
            .set('Authorization', autenticado());

        expect(resposta.status).toBe(500);
        expect(resposta.body.erro).toBe('Erro ao buscar ordens de serviço.');
    });

    // BUSCAR POR PROTOCOLO

    test('Deve buscar uma ordem pelo protocolo', async () => {
        const ordem = {
            id: 1,
            protocolo: 'OS-001',
            status: 'ABERTA'
        };

        pool.query.mockResolvedValueOnce([[ordem]]);

        const resposta = await request(app)
            .get('/api/ordens-servico/protocolo/OS-001')
            .set('Authorization', autenticado());

        expect(resposta.status).toBe(200);
        expect(resposta.body.protocolo).toBe('OS-001');
    });

    test('Deve retornar 404 quando o protocolo não existir', async () => {
        pool.query.mockResolvedValueOnce([[]]);

        const resposta = await request(app)
            .get('/api/ordens-servico/protocolo/OS-999')
            .set('Authorization', autenticado());

        expect(resposta.status).toBe(404);
        expect(resposta.body.erro).toBe('Ordem de serviço não encontrada.');
    });

    test('Deve retornar erro interno ao falhar na busca por protocolo', async () => {
        pool.query.mockRejectedValueOnce(new Error('Falha no banco'));

        const resposta = await request(app)
            .get('/api/ordens-servico/protocolo/OS-001')
            .set('Authorization', autenticado());

        expect(resposta.status).toBe(500);
        expect(resposta.body.erro).toBe('Erro ao buscar ordem de serviço.');
    });

    // CADASTRAR ORDEM

    test('Deve criar uma ordem de serviço com dados válidos', async () => {
        pool.query
            .mockResolvedValueOnce([[{ id: 10 }]])
            .mockResolvedValueOnce([{ insertId: 55 }]);

        const resposta = await request(app)
            .post('/api/ordens-servico')
            .set('Authorization', autenticado('ADMIN'))
            .send({
                protocolo: 'OS-TESTE-001',
                clienteId: 1,
                equipamentoId: 10,
                tecnicoId: 2,
                relatoDefeito: 'Equipamento não liga.',
                laudoTecnico: '',
                status: 'ABERTA',
                valorServico: 150
            });

        expect(resposta.status).toBe(201);
        expect(resposta.body.id).toBe(55);
        expect(resposta.body.protocolo).toBe('OS-TESTE-001');
        expect(pool.query).toHaveBeenCalledTimes(2);
    });

    test('Deve rejeitar cadastro com dados inválidos', async () => {
        const resposta = await request(app)
            .post('/api/ordens-servico')
            .set('Authorization', autenticado())
            .send({
                clienteId: 0,
                equipamentoId: 0,
                relatoDefeito: '',
                status: 'INVALIDO',
                valorServico: -10
            });

        expect(resposta.status).toBe(400);
        expect(resposta.body.erros).toBeDefined();
        expect(resposta.body.erros.length).toBeGreaterThan(0);
        expect(pool.query).not.toHaveBeenCalled();
    });

    test('Deve rejeitar equipamento que não pertence ao cliente', async () => {
        pool.query.mockResolvedValueOnce([[]]);

        const resposta = await request(app)
            .post('/api/ordens-servico')
            .set('Authorization', autenticado())
            .send({
                protocolo: 'OS-TESTE-002',
                clienteId: 1,
                equipamentoId: 10,
                relatoDefeito: 'Equipamento não liga.',
                status: 'ABERTA',
                valorServico: 100
            });

        expect(resposta.status).toBe(400);
        expect(resposta.body.erro).toBe(
            'O equipamento não pertence ao cliente selecionado.'
        );
    });

    test('Deve tratar protocolo duplicado no cadastro', async () => {
        pool.query
            .mockResolvedValueOnce([[{ id: 10 }]])
            .mockRejectedValueOnce({ code: 'ER_DUP_ENTRY' });

        const resposta = await request(app)
            .post('/api/ordens-servico')
            .set('Authorization', autenticado())
            .send({
                protocolo: 'OS-001',
                clienteId: 1,
                equipamentoId: 10,
                relatoDefeito: 'Equipamento não liga.',
                status: 'ABERTA',
                valorServico: 100
            });

        expect(resposta.status).toBe(409);
        expect(resposta.body.erro).toBe(
            'Este protocolo já está cadastrado.'
        );
    });

    // ATUALIZAR ORDEM COM TRANSAÇÃO

    test('Deve atualizar uma ordem e confirmar a transação', async () => {
        conexaoMock.query
            .mockResolvedValueOnce([[
                {
                    id: 1,
                    status: 'ABERTA',
                    relato_defeito: 'Defeito antigo',
                    laudo_tecnico: null,
                    tecnico_id: 2,
                    valor_servico: 100
                }
            ]])
            .mockResolvedValueOnce([{ affectedRows: 1 }]);

        const resposta = await request(app)
            .patch('/api/ordens-servico/1')
            .set('Authorization', autenticado())
            .send({
                status: 'EM_ANDAMENTO',
                relatoDefeito: 'Equipamento em análise.',
                valorServico: 150
            });

        expect(resposta.status).toBe(200);
        expect(resposta.body.mensagem).toBe(
            'Ordem de serviço atualizada com sucesso!'
        );
        expect(conexaoMock.beginTransaction).toHaveBeenCalled();
        expect(conexaoMock.commit).toHaveBeenCalled();
        expect(conexaoMock.rollback).not.toHaveBeenCalled();
        expect(conexaoMock.release).toHaveBeenCalled();
    });

    test('Deve rejeitar atualização com ID inválido', async () => {
        const resposta = await request(app)
            .patch('/api/ordens-servico/0')
            .set('Authorization', autenticado())
            .send({ status: 'CONCLUIDA' });

        expect(resposta.status).toBe(400);
        expect(resposta.body.erro).toBe('ID inválido.');
        expect(pool.getConnection).not.toHaveBeenCalled();
    });

    test('Deve desfazer transação quando a ordem não existir', async () => {
        conexaoMock.query.mockResolvedValueOnce([[]]);

        const resposta = await request(app)
            .patch('/api/ordens-servico/999')
            .set('Authorization', autenticado())
            .send({ status: 'CONCLUIDA' });

        expect(resposta.status).toBe(404);
        expect(conexaoMock.rollback).toHaveBeenCalled();
        expect(conexaoMock.commit).not.toHaveBeenCalled();
        expect(conexaoMock.release).toHaveBeenCalled();
    });

    test('Deve desfazer transação quando o status for inválido', async () => {
        conexaoMock.query.mockResolvedValueOnce([[
            {
                id: 1,
                status: 'ABERTA',
                relato_defeito: 'Defeito',
                laudo_tecnico: null,
                tecnico_id: null,
                valor_servico: 100
            }
        ]]);

        const resposta = await request(app)
            .patch('/api/ordens-servico/1')
            .set('Authorization', autenticado())
            .send({ status: 'STATUS_INVALIDO' });

        expect(resposta.status).toBe(400);
        expect(resposta.body.erro).toBe('Status inválido.');
        expect(conexaoMock.rollback).toHaveBeenCalled();
        expect(conexaoMock.commit).not.toHaveBeenCalled();
    });

    test('Deve desfazer transação quando o valor for inválido', async () => {
        conexaoMock.query.mockResolvedValueOnce([[
            {
                id: 1,
                status: 'ABERTA',
                relato_defeito: 'Defeito',
                laudo_tecnico: null,
                tecnico_id: null,
                valor_servico: 100
            }
        ]]);

        const resposta = await request(app)
            .patch('/api/ordens-servico/1')
            .set('Authorization', autenticado())
            .send({ valorServico: -50 });

        expect(resposta.status).toBe(400);
        expect(resposta.body.erro).toBe('Valor do serviço inválido.');
        expect(conexaoMock.rollback).toHaveBeenCalled();
        expect(conexaoMock.commit).not.toHaveBeenCalled();
    });

    test('Deve tratar erro durante a atualização e liberar conexão', async () => {
        conexaoMock.beginTransaction.mockRejectedValueOnce(
            new Error('Falha na transação')
        );

        const resposta = await request(app)
            .patch('/api/ordens-servico/1')
            .set('Authorization', autenticado())
            .send({ status: 'CONCLUIDA' });

        expect(resposta.status).toBe(500);
        expect(resposta.body.erro).toBe(
            'Erro ao atualizar ordem de serviço.'
        );
        expect(conexaoMock.rollback).toHaveBeenCalled();
        expect(conexaoMock.release).toHaveBeenCalled();
    });

    // EXCLUIR ORDEM

    test('Deve excluir uma ordem de serviço existente', async () => {
        pool.query.mockResolvedValueOnce([{ affectedRows: 1 }]);

        const resposta = await request(app)
            .delete('/api/ordens-servico/1')
            .set('Authorization', autenticado());

        expect(resposta.status).toBe(200);
        expect(resposta.body.mensagem).toBe(
            'Ordem de serviço excluída com sucesso!'
        );
    });

    test('Deve retornar 404 ao excluir uma ordem inexistente', async () => {
        pool.query.mockResolvedValueOnce([{ affectedRows: 0 }]);

        const resposta = await request(app)
            .delete('/api/ordens-servico/999')
            .set('Authorization', autenticado());

        expect(resposta.status).toBe(404);
        expect(resposta.body.erro).toBe(
            'Ordem de serviço não encontrada.'
        );
    });

    test('Deve rejeitar exclusão com ID inválido', async () => {
        const resposta = await request(app)
            .delete('/api/ordens-servico/0')
            .set('Authorization', autenticado());

        expect(resposta.status).toBe(400);
        expect(resposta.body.erro).toBe('ID inválido.');
        expect(pool.query).not.toHaveBeenCalled();
    });

    test('Deve tratar erro interno durante a exclusão', async () => {
        pool.query.mockRejectedValueOnce(new Error('Falha no banco'));

        const resposta = await request(app)
            .delete('/api/ordens-servico/1')
            .set('Authorization', autenticado());

        expect(resposta.status).toBe(500);
        expect(resposta.body.erro).toBe('Erro ao excluir ordem de serviço.');
    });
});
