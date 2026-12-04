
-- TechOS - Dados de demonstracao
-- Acrescenta equipamentos e ordens sem apagar registros existentes.
-- Pode ser executado novamente sem duplicar os registros deste roteiro.

USE techos_db;

-- ==========================================
-- 1. EQUIPAMENTOS DE DEMONSTRACAO
-- ==========================================

INSERT INTO equipamentos
(cliente_id, tipo, marca, modelo, numero_serie, observacoes)
SELECT 2, 'Impressora', 'HP', 'LaserJet Pro',
       'DEMO-EQ-002', 'Equipamento para demonstracao'
WHERE NOT EXISTS (
    SELECT 1 FROM equipamentos
    WHERE numero_serie = 'DEMO-EQ-002'
);

INSERT INTO equipamentos
(cliente_id, tipo, marca, modelo, numero_serie, observacoes)
SELECT 3, 'Notebook', 'Lenovo', 'IdeaPad 3',
       'DEMO-EQ-003', 'Equipamento para demonstracao'
WHERE NOT EXISTS (
    SELECT 1 FROM equipamentos
    WHERE numero_serie = 'DEMO-EQ-003'
);

-- ==========================================
-- 2. ORDEM DE SERVICO ABERTA
-- ==========================================

INSERT INTO ordens_servico
(protocolo, cliente_id, equipamento_id, tecnico_id,
 relato_defeito, laudo_tecnico, status, valor_servico)
SELECT
    'OS-DEMO-2026-001',
    2,
    e.id,
    NULL,
    'Impressora apresenta falhas na impressao.',
    NULL,
    'ABERTA',
    0.00
FROM equipamentos e
WHERE e.numero_serie = 'DEMO-EQ-002'
  AND e.cliente_id = 2
  AND NOT EXISTS (
      SELECT 1 FROM ordens_servico
      WHERE protocolo = 'OS-DEMO-2026-001'
  )
LIMIT 1;

-- ==========================================
-- 3. ORDEM DE SERVICO CONCLUIDA
-- ==========================================

INSERT INTO ordens_servico
(protocolo, cliente_id, equipamento_id, tecnico_id,
 relato_defeito, laudo_tecnico, status, valor_servico)
SELECT
    'OS-DEMO-2026-002',
    3,
    e.id,
    2,
    'Notebook apresentava lentidao.',
    'Limpeza interna e otimizacao do sistema realizadas.',
    'CONCLUIDA',
    150.00
FROM equipamentos e
WHERE e.numero_serie = 'DEMO-EQ-003'
  AND e.cliente_id = 3
  AND NOT EXISTS (
      SELECT 1 FROM ordens_servico
      WHERE protocolo = 'OS-DEMO-2026-002'
  )
LIMIT 1;
