# Requisitos Não Funcionais (RNF) — TechOS

Este documento apresenta os requisitos não funcionais do sistema TechOS, definidos com base nas características de qualidade da norma ISO/IEC 25010.

## RNF01 — Desempenho

**Categoria:** Eficiência de desempenho.

Os endpoints da API deverão responder em até 250 milissegundos, considerando um cenário de teste com até 50 requisições simultâneas.

## RNF02 — Segurança das Senhas

**Categoria:** Segurança.

Todas as senhas deverão ser armazenadas utilizando hash bcrypt, com custo mínimo de 10, impedindo o armazenamento de senhas em texto puro.

## RNF03 — Segurança e Autenticação JWT

**Categoria:** Segurança.

Todas as rotas privadas deverão exigir autenticação por token JWT no formato Bearer, com tempo de expiração de 8 horas. Requisições sem token válido deverão retornar HTTP 401.

## RNF04 — Acessibilidade

**Categoria:** Usabilidade.

A interface deverá apresentar contraste mínimo de 4,5:1 para textos comuns, conforme WCAG 2.1, e permitir navegação por teclado nas funcionalidades principais.

## RNF05 — Compatibilidade e Responsividade

**Categoria:** Compatibilidade.

O sistema deverá funcionar em telas com largura entre 375px e 1920px, sem apresentar rolagem horizontal, mantendo a organização dos elementos da interface.

## RNF06 — Confiabilidade e Integridade dos Dados

**Categoria:** Confiabilidade.

O banco de dados deverá utilizar chaves primárias, chaves estrangeiras e transações para preservar a integridade das informações. Operações transacionais deverão executar COMMIT em caso de sucesso e ROLLBACK em caso de falha.

## RNF07 — Manutenibilidade

**Categoria:** Manutenibilidade.

O sistema deverá manter a arquitetura MVC, com separação entre Models, Controllers, Routes e Views. Cada responsabilidade deverá permanecer em seu respectivo módulo, evitando consultas SQL diretamente nos arquivos HTML.

## RNF08 — Portabilidade e Configuração

**Categoria:** Flexibilidade.

As configurações do ambiente, incluindo credenciais do banco de dados e chave secreta JWT, deverão ser armazenadas em variáveis de ambiente no arquivo `.env`. O projeto deverá possuir um arquivo `.env.example` para orientar a configuração em outros ambientes, sem expor informações sensíveis.

## Considerações finais

Os requisitos não funcionais estabelecem critérios de qualidade, segurança, desempenho, acessibilidade e organização para o desenvolvimento do TechOS.

Eles deverão ser utilizados como referência durante a implementação, os testes e a validação final do sistema.