# Relatório de Qualidade — TechOS

## 1. Objetivo

Registrar os resultados dos testes automatizados e do teste de carga realizados no sistema TechOS, verificando seu funcionamento e desempenho.

## 2. Testes automatizados

Foi utilizada a ferramenta Jest para executar os testes automatizados da aplicação.

**Resultado:**
- Total de testes: 22
- Testes aprovados: 22
- Testes reprovados: 0
- Suítes aprovadas: 1

### Cobertura de código

Execução realizada com o comando:

```bash
npm.cmd test -- --coverage
```

Resultados obtidos:

| Arquivo ou módulo | Cobertura de linhas |
|---|---:|
| Total do projeto | 48,68% |
| server.js | 86,20% |
| AuthController.js | 65,51% |
| OrdemServicoController.js | 93,58% |
| OrdemServico.js | 89,65% |
| Middleware de autenticação | 81,81% |
| Middleware de autorização | 80,00% |
| Rotas | 100% |

A cobertura geral foi de 48,68%. Os resultados demonstram maior cobertura nos módulos de autenticação, ordens de serviço, middlewares e rotas. Os demais controllers e models ainda possuem trechos que não foram exercitados pelos testes.

## 3. Teste de carga

Foi utilizada a ferramenta Autocannon para avaliar o desempenho da API.

**Comando executado:**

```bash
npx.cmd autocannon -c 20 -d 5 http://localhost:3000/api/status
```

**Configuração:**
- Conexões simultâneas: 20
- Duração: 5 segundos
- Endpoint testado: `/api/status`

### Resultados

| Métrica | Resultado |
|---|---:|
| Total de requisições | Aproximadamente 82.000 |
| Requisições por segundo (média) | 16.394,41 |
| Latência média | 0,77 ms |
| Latência p95 (97,5%) | 2 ms |
| Latência p99 | 2 ms |
| Latência máxima | 21 ms |
| Dados transferidos | 31,1 MB |

O teste apresentou latência média inferior a 1 milissegundo, com latência máxima registrada de 21 milissegundos durante a execução.

## 4. Conclusão

Os testes automatizados demonstraram que os 22 testes executados foram aprovados.

O teste de carga apresentou resultados positivos para o endpoint de status da API, com média de 16.394,41 requisições por segundo e latência média de 0,77 ms no ambiente local.

A cobertura geral de código foi de 48,68%, indicando que ainda existem módulos que podem receber mais testes automatizados.

Conclui-se que os testes realizados contribuíram para avaliar a qualidade, o funcionamento e o desempenho do sistema TechOS.

**Projeto:** TechOS — Sistema de Gestão de Ordens de Serviço  
**Instituição:** SENAI Pernambuco — Unidade Belo Jardim