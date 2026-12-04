# TechOS — Sistema de Gestão de Ordens de Serviço

Sistema web desenvolvido para a TechServices, com o objetivo de organizar e gerenciar os processos de assistência técnica, incluindo clientes, equipamentos, usuários e ordens de serviço.

## 1. Identificação do Projeto

- **Aluna:** Allyce Teixeira
- **Instituição:** SENAI Pernambuco — Unidade Belo Jardim
- **Curso:** Técnico em Desenvolvimento de Sistemas
- **Unidade Curricular:** Desenvolvimento de Sistemas
- **Carga horária:** 200 horas / 40 encontros
- **Docente responsável:** Ryan Oliveira
- **Modalidade:** Projeto individual — Aprendizagem Baseada em Projetos (PBL)

## 2. Tecnologias Utilizadas

- **Frontend:** HTML5, CSS3 e JavaScript.
- **Backend:** Node.js e Express.
- **Banco de dados:** MySQL.
- **Bibliotecas:** mysql2, jsonwebtoken, bcryptjs, dotenv e cors.
- **Testes automatizados:** Jest e Supertest.
- **Ambiente local:** XAMPP.
- **Modelagem e administração:** MySQL Workbench.
- **Editor:** Visual Studio Code.
- **Versionamento:** Git e GitHub.

## 3. Arquitetura do Sistema

O TechOS utiliza o modelo cliente-servidor, organizado em três camadas:

1. **Frontend:** interface desenvolvida em HTML5, CSS3 e JavaScript, responsável pela interação com os usuários e comunicação com a API por meio de requisições Fetch.
2. **Backend:** API REST desenvolvida com Node.js e Express, organizada seguindo o padrão MVC, responsável pelas regras de negócio, autenticação e controle de acesso.
3. **Banco de Dados:** MySQL, responsável pelo armazenamento e gerenciamento das informações de usuários, clientes, equipamentos e ordens de serviço.

O diagrama da arquitetura está disponível em `docs/arquitetura-techos.png`.

## 4. Funcionalidades do Sistema

- Autenticação de usuários com JWT.
- Controle de acesso por perfil.
- Cadastro e gerenciamento de clientes.
- Cadastro e gerenciamento de equipamentos.
- Abertura e gerenciamento de ordens de serviço.
- Atualização de status das ordens de serviço.
- Gerenciamento de usuários.
- Dashboard com indicadores do sistema.

## 5. Organização do Projeto

```text
TechOS/
├── docs/
├── public/
│   ├── css/
│   ├── js/
│   └── index.html
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
├── tests/
│   └── auth.test.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 6. Segurança

O sistema utiliza:

- Hash de senhas com bcryptjs.
- Autenticação por tokens JWT.
- Middleware para proteção de rotas.
- Controle de permissões conforme o perfil do usuário.
- Variáveis de ambiente para configurações sensíveis.

## 7. Testes Automatizados

O projeto utiliza Jest e Supertest para realizar testes automatizados das rotas da API.

Os testes estão organizados na pasta `tests/`, no arquivo `auth.test.js`.

### Cenários testados

1. Verificação do status da API.
2. Login com e-mail e senha válidos.
3. Rejeição de login com senha incorreta.
4. Cadastro de ordem de serviço com dados válidos.
5. Listagem de ordens de serviço.

### Como executar os testes

No terminal, dentro da pasta principal do projeto, execute:

```bash
npm test
```

### Resultado dos testes

Na última execução foram obtidos os seguintes resultados:

- **Suítes de teste:** 1 aprovada.
- **Testes executados:** 5.
- **Testes aprovados:** 5.
- **Testes com falha:** 0.

**Observação:** os testes atuais utilizam simulação das consultas ao banco de dados, permitindo verificar as respostas da API sem modificar os registros reais do MySQL.

## 8. Objetivo

Desenvolver uma aplicação web para facilitar o gerenciamento de uma assistência técnica, aplicando conhecimentos de desenvolvimento frontend, backend, banco de dados, segurança, versionamento, testes e documentação de software.