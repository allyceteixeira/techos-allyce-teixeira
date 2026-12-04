
# Roteiro de Demonstração — TechOS

## 1. Apresentação do sistema

O TechOS é um sistema de gestão de ordens de serviço desenvolvido como projeto acadêmico no SENAI Belo Jardim.

O sistema permite organizar clientes, equipamentos, usuários e ordens de serviço, facilitando o acompanhamento dos atendimentos técnicos.

## 2. Tecnologias utilizadas

- Node.js
- Express
- MySQL
- JavaScript
- HTML e CSS
- JWT para autenticação
- Jest e Supertest para testes automatizados

## 3. Preparação para a demonstração

1. Iniciar o banco de dados MySQL.
2. Verificar as configurações do arquivo `.env`.
3. Instalar as dependências com `npm install`.
4. Iniciar a aplicação com `npm start`.
5. Acessar `http://localhost:3000`.

## 4. Fluxo de demonstração

### Etapa 1 — Autenticação

- Apresentar a tela de login.
- Demonstrar a autenticação de usuário.
- Explicar a utilização de token JWT.
- Apresentar os perfis ADMIN, TECNICO e ATENDENTE.

### Etapa 2 — Clientes

- Apresentar a listagem de clientes.
- Demonstrar o cadastro e a edição de clientes.
- Explicar a validação de CPF/CNPJ.

### Etapa 3 — Equipamentos

- Apresentar os equipamentos cadastrados.
- Demonstrar o vínculo entre equipamento e cliente.
- Explicar a organização dos dados.

### Etapa 4 — Ordens de serviço

Apresentar os exemplos cadastrados:

| Protocolo | Status | Valor |
|---|---|---:|
| OS-DEMO-2026-001 | ABERTA | R$ 0,00 |
| OS-DEMO-2026-002 | CONCLUIDA | R$ 150,00 |
| Ordens existentes | EM_ANDAMENTO | Valores cadastrados |

Explicar o ciclo de atendimento e a atualização do status das ordens.

### Etapa 5 — Usuários e permissões

- Apresentar os perfis de acesso.
- Explicar a restrição de funcionalidades conforme o perfil.
- Demonstrar que operações administrativas exigem autorização.

## 5. Qualidade e testes

- 22 testes automatizados aprovados.
- Integração contínua configurada com GitHub Actions.
- Documentação da API em `docs/openapi.yaml`.
- Relatório de qualidade em `docs/RELATORIO_QUALIDADE.md`.
- Evidência de desempenho com Lighthouse.

## 6. Banco de dados

O banco utilizado é o MySQL, com as tabelas:

- clientes
- equipamentos
- usuarios
- ordens_servico

O arquivo `docs/seed.sql` contém dados adicionais para demonstração.

## 7. Encerramento

O TechOS reúne autenticação, controle de acesso, gerenciamento de clientes, equipamentos e ordens de serviço em uma aplicação integrada.

O projeto foi versionado no GitHub e possui testes automatizados e documentação técnica.
