
const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

jest.mock('../src/config/database', () => ({
    pool: {
        query: jest.fn()
    },
    testarConexao: jest.fn()
}));

const app = require('../src/server');
const { pool } = require('../src/config/database');

process.env.JWT_SECRET = 'chave_teste_techos_segura_123456';

function gerarToken(perfil = 'ADMIN') {
    return jwt.sign(
        { id: 1, perfil },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );
}

describe('Testes da API TechOS', () => {

    afterEach(() => {
        jest.clearAllMocks();
    });

    test('Deve retornar o status online da API', async () => {
        const resposta = await request(app)
            .get('/api/status');

        expect(resposta.status).toBe(200);
        expect(resposta.body.status).toBe('online');
        expect(resposta.body.sistema).toBe('TechOS API');
    });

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
                senha: 'SenhaErrada123'
            });

        expect(resposta.status).toBe(401);
        expect(resposta.body.erro).toBe('E-mail ou senha inválidos.');
        expect(resposta.body.token).toBeUndefined();
    });

    test('Deve criar uma ordem de serviço com dados válidos', async () => {
        pool.query
            .mockResolvedValueOnce([[{ id: 10 }]])
            .mockResolvedValueOnce([{ insertId: 55 }]);

        const resposta = await request(app)
            .post('/api/ordens-servico')
            .set('Authorization', `Bearer ${gerarToken('ADMIN')}`)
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

    test('Deve listar as ordens de serviço', async () => {
        const ordens = [
            {
                id: 1,
                protocolo: 'OS-001',
                status: 'ABERTA',
                cliente_nome: 'Cliente Teste'
            }
        ];

        pool.query.mockResolvedValueOnce([ordens]);

        const resposta = await request(app)
            .get('/api/ordens-servico')
            .set('Authorization', `Bearer ${gerarToken('ADMIN')}`);

        expect(resposta.status).toBe(200);
        expect(resposta.body).toHaveLength(1);
        expect(resposta.body[0].protocolo).toBe('OS-001');
    });

});
