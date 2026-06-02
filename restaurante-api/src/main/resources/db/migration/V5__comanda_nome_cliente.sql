ALTER TABLE comandas ADD COLUMN IF NOT EXISTS nome_cliente VARCHAR(150);

-- corrige mesas travadas sem comanda aberta
UPDATE mesas SET status = 'LIVRE'
WHERE status = 'OCUPADA'
AND id NOT IN (
    SELECT DISTINCT mesa_id FROM comandas WHERE status = 'ABERTA'
);
