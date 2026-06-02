#!/bin/bash
# Reset operacional — limpa pedidos/comandas/pagamentos e libera mesas
# Uso: ./scripts/reset_operacional.sh

set -e

# Carrega variáveis do .env se existir
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

DB_USER="${POSTGRES_USER:-restaurante}"
DB_NAME="${POSTGRES_DB:-restaurante}"

echo "⚠️  Isso vai apagar TODAS as comandas, itens e pagamentos."
echo "   Produtos, usuários e mesas serão preservados."
echo ""
read -p "Confirmar? (s/N): " confirm

if [[ "$confirm" != "s" && "$confirm" != "S" ]]; then
  echo "Cancelado."
  exit 0
fi

echo ""
echo "🧹 Limpando dados operacionais..."

docker-compose exec postgres psql -U "$DB_USER" -d "$DB_NAME" -c "
BEGIN;
DELETE FROM pagamentos;
DELETE FROM itens_comanda;
DELETE FROM comandas;
DELETE FROM alertas_estoque;
UPDATE mesas SET status = 'LIVRE';
COMMIT;
SELECT 'comandas=' || COUNT(*) FROM comandas
UNION ALL SELECT 'itens=' || COUNT(*) FROM itens_comanda
UNION ALL SELECT 'mesas_livres=' || COUNT(*) FROM mesas WHERE status = 'LIVRE';
"

echo ""
echo "✅ Base limpa. Pronto para novos testes."
