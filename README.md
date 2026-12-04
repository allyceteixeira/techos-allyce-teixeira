# TechOS — Sistema de Gestão de Ordens de Serviço

Sistema web desenvolvido para a TechServices, com o objetivo de organizar e gerenciar processos de assistência técnica, incluindo clientes, equipamentos, usuários e ordens de serviço.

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
- **Administração do banco:** MySQL Workbench.
- **Editor:** Visual Studio Code.
- **Versionamento:** Git e GitHub.

## 3. Arquitetura do Sistema

O TechOS utiliza o modelo cliente-servidor, organizado em três camadas:

1. **Frontend:** interface desenvolvida em HTML5, CSS3 e JavaScript, responsável pela interação com os usuários e comunicação com a API por meio de requisições Fetch.
2. **Backend:** API REST desenvolvida com Node.js e Express, organizada seguindo o padrão MVC, responsável pelas regras de negócio, autenticação e controle de acesso.
3. **Banco de Dados:** MySQL, responsável pelo armazenamento e gerenciamento das informações de usuários, clientes, equipamentos e ordens de serviço.

## 4. Funcionalidades do Sistema

- Autenticação de usuários com JWT.
- Controle de acesso por perfil.
- Cadastro e gerenciamento de clientes.
- Cadastro e gerenciamento de equipamentos.
- Abertura e gerenciamento de ordens de serviço.
- Atualização de status das ordens de serviço.
- Gerenciamento de usuários.
- Dashboard com indicadores do sistema.
- Proteção de rotas conforme as permissões dos usuários.

## 5. Organização do Projeto

```text
TechOS/
├── .github/
│   └── workflows/
│       └── ci.yml
├── docs/
│   ├── openapi.yaml
│   ├── seed.sql
│   ├── ROTEIRO_DEMO.md
│   ├── DEV_CHARTER.md
│   ├── ESTIMATIVAS.md
│   ├── RELATORIO_QUALIDADE.md
│   ├── RELATORIO_TRANSACOES.md
│   ├── RNF.md
│   ├── STACK_TECNOLOGICA.md
│   └── schema.sql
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

## 7. Banco de Dados

O projeto utiliza MySQL com o banco de dados `techos_db`.

As principais tabelas são:

- `clientes`
- `equipamentos`
- `usuarios`
- `ordens_servico`

O banco possui relacionamentos entre clientes, equipamentos, usuários e ordens de serviço, além de restrições de integridade referencial.

O arquivo `docs/seed.sql` contém registros adicionais para demonstração e homologação.

## 8. Testes Automatizados

O projeto utiliza Jest e Supertest para verificar o funcionamento das rotas e funcionalidades da API.

### Resultado dos testes

Na última execução:

- **Suítes de teste:** 1 aprovada.
- **Testes executados:** 22.
- **Testes aprovados:** 22.
- **Testes com falha:** 0.
- **Cobertura geral registrada:** 48,68%.

Os testes utilizam simulações de consultas ao banco de dados, permitindo verificar as respostas da API sem modificar os registros reais do MySQL.

### Como executar os testes

No terminal, dentro da pasta principal do projeto:

```bash
npm test
```

No PowerShell do Windows, caso necessário:

```powershell
npm.cmd test
```

## 9. Integração Contínua

O projeto possui integração contínua configurada pelo GitHub Actions.

O fluxo automatizado executa:

1. Download do código do repositório.
2. Configuração do ambiente Node.js.
3. Instalação das dependências.
4. Execução dos testes automatizados.

O workflow está localizado em `.github/workflows/ci.yml`.

## 10. Qualidade e Desempenho

Foram realizados testes e avaliações de qualidade, incluindo:

- Testes automatizados com Jest e Supertest.
- Análise de desempenho com Lighthouse.
- Verificação de acessibilidade.
- Avaliação de boas práticas.
- Teste de carga da API.

### Resultados do Lighthouse

- **Performance:** 100.
- **Acessibilidade:** 100.
- **Boas práticas:** 77.

Os resultados detalhados estão registrados em `docs/RELATORIO_QUALIDADE.md`.

## 11. Documentação da API

A documentação dos endpoints está disponível em:

`docs/openapi.yaml`

O arquivo segue o padrão OpenAPI e descreve as rotas, parâmetros, autenticação e respostas da API.

## 12. Como Executar o Projeto

### Pré-requisitos

- Node.js instalado.
- MySQL instalado e em execução.
- Banco de dados `techos_db` configurado.
- Arquivo `.env` preenchido conforme o modelo `.env.example`.

### Instalação

Na pasta principal do projeto, instale as dependências:

```bash
npm install
```

### Inicialização

Com o banco de dados configurado e o arquivo `.env preenchido, execute:

```bash
npm start
```

No PowerShell do Windows, também é possível utilizar:

```powershell
npm.cmd start
```

A aplicação estará disponível localmente em:

`http://localhost:3000`

## 13. Demonstração

O roteiro de apresentação está disponível em:

`docs/ROTEIRO_DEMO.md`

O documento apresenta a sequência sugerida para demonstrar autenticação, clientes, equipamentos, ordens de serviço, usuários e permissões.

## 14. Repositório

Código-fonte e documentação do projeto:

https://github.com/allyceteixeira/techos-allyce-teixeira

## 15. Considerações Finais

O TechOS foi desenvolvido como projeto acadêmico do curso Técnico em Desenvolvimento de Sistemas, aplicando conhecimentos de desenvolvimento frontend e backend, banco de dados, segurança, testes automatizados, versionamento e documentação de software.

O projeto reúne funcionalidades de gerenciamento de assistência técnica em uma aplicação integrada, com foco na organização dos processos e no controle das ordens de serviço.