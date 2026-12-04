
-- TechOS
-- Indice para otimizar consultas de ordens de servico
-- Filtragem por status e ordenacao por data de abertura.

CREATE INDEX idx_os_status_aberto_em
ON ordens_servico (status, aberto_em);
