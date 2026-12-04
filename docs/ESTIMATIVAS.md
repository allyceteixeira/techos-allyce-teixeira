# Estimativas Técnicas — TechOS

## 1. Objetivo

Este documento apresenta as estimativas de esforço para o desenvolvimento das principais funcionalidades do sistema TechOS, utilizando a técnica de Story Points baseada na sequência de Fibonacci.

As estimativas consideram a complexidade técnica, as regras de negócio, a integração com o banco de dados e o esforço necessário para implementar e testar cada funcionalidade.

## 2. Escala de estimativas

| Story Points | Complexidade |
|---|---|
| 1 | Muito baixa |
| 2 | Baixa |
| 3 | Média |
| 5 | Alta |
| 8 | Muito alta |
| 13 | Extremamente alta |

## 3. Estimativas das User Stories

| ID | User Story | Story Points | Sprint principal | Justificativa Técnica |
|---|---|:---:|---|---|
| US01 | Login e Autenticação JWT | 8 | Sprint 3 | Implementação de autenticação com bcrypt, geração e validação de tokens JWT, controle de sessões e middleware para proteção das rotas. |
| US02 | Cadastro de Clientes | 3 | Sprint 3 | Desenvolvimento das operações de cadastro, consulta, edição e exclusão, com validação dos campos e persistência no MySQL. |
| US03 | Cadastro de Equipamentos | 3 | Sprint 3 | Implementação do CRUD de equipamentos, incluindo validações e relacionamento por chave estrangeira com os clientes. |
| US04 | Abertura de Ordem de Serviço | 8 | Sprint 3 | Desenvolvimento do cadastro de ordens de serviço, associação com clientes e equipamentos, geração de protocolo e validação das informações. |
| US05 | Atualização do Status da OS | 5 | Sprint 3 | Implementação da atualização de status, controle das etapas da ordem de serviço e validação das transições entre os estados. |
| US06 | Relatórios e Dashboard de OS | 5 | Sprint 4 | Desenvolvimento de consultas agregadas no MySQL, organização dos indicadores e apresentação dinâmica dos dados no dashboard. |

## 4. Planejamento das Sprints

### Sprint 3 — Integração e autenticação

- US01: Login e autenticação JWT.
- US02: Cadastro de clientes.
- US03: Cadastro de equipamentos.
- US04: Abertura de ordens de serviço.
- US05: Atualização do status das ordens de serviço.

### Sprint 4 — Finalização e qualidade

- US04: Revisão da integridade dos dados, protocolo e transações no banco de dados.
- US05: Testes das transições de status e validação das regras de negócio.
- US06: Relatórios e indicadores do dashboard.
- Testes de integração, documentação e preparação da versão final.

## 5. Considerações finais

As estimativas foram definidas considerando a complexidade de cada funcionalidade e os conhecimentos técnicos necessários para sua implementação.

A sequência de Fibonacci foi utilizada para representar o aumento progressivo da complexidade das tarefas.

O planejamento poderá ser ajustado conforme os resultados dos testes e as necessidades identificadas durante o desenvolvimento do TechOS.