-- ============================================================
-- RESET OPERACIONAL — limpa dados de teste
-- Preserva: produtos, categorias, usuarios, ingredientes,
--            receitas, opcao_grupos, opcao_itens, mesas
-- Remove:    comandas, itens, pagamentos, alertas de estoque
-- ============================================================

BEGIN;

-- 1. Pagamentos
DELETE FROM pagamentos;

-- 2. Itens das comandas
DELETE FROM itens_comanda;

-- 3. Comandas
DELETE FROM comandas;

-- 4. Alertas de estoque (gerados durante os testes)
DELETE FROM alertas_estoque;

-- 5. Resetar status de todas as mesas para LIVRE
UPDATE mesas SET status = 'LIVRE';

COMMIT;

-- Confirmação
SELECT
  (SELECT COUNT(*) FROM comandas)       AS comandas,
  (SELECT COUNT(*) FROM itens_comanda)  AS itens,
  (SELECT COUNT(*) FROM pagamentos)     AS pagamentos,
  (SELECT COUNT(*) FROM mesas WHERE status = 'LIVRE') AS mesas_livres;
