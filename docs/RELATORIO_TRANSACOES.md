# Relatório de Transações e Índices — TechOS

## 1. Objetivo

Implementar transações no banco de dados para garantir a integridade das operações de atualização das ordens de serviço.

## 2. Mecanismo de armazenamento

A tabela `ordens_servico` utiliza o mecanismo InnoDB do MySQL, que oferece suporte às propriedades ACID.

## 3. Propriedades ACID

- **Atomicidade:** a operação é confirmada por meio de COMMIT ou desfeita por ROLLBACK.
- **Consistência:** as validações impedem a gravação de status inválidos e valores negativos.
- **Isolamento:** a consulta `SELECT ... FOR UPDATE` bloqueia a linha durante a transação.
- **Durabilidade:** o COMMIT confirma as alterações no banco de dados.

## 4. Implementação

No arquivo `src/controllers/OrdemServicoController.js`, o método `atualizar()` utiliza:

- `beginTransaction()` para iniciar a transação.
- `commit()` para confirmar as alterações.
- `rollback()` para desfazer alterações em caso de erro.
- `release()` para liberar a conexão.

## 5. Índice criado

Foi criado o seguinte índice na tabela `ordens_servico`:

```sql
CREATE INDEX idx_os_status_aberto_em
ON ordens_servico (status, aberto_em);
```

O índice auxilia consultas que filtram pelo status e utilizam a data de abertura.

## 6. Mecanismo do banco

Tabela: `ordens_servico`

Mecanismo: InnoDB

Banco de dados: `techos_db`

## 7. Conclusão

A implementação utiliza transações e índice no MySQL para melhorar a integridade e o desempenho das operações do TechOS.