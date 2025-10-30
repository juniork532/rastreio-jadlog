#!/bin/bash

echo "🧪 Testando Webhook do Sistema de Rastreamento"
echo "================================================"
echo ""

# Obter o domínio atual
DOMAIN=$(env | grep REPLIT_DEV_DOMAIN | cut -d'=' -f2)

if [ -z "$DOMAIN" ]; then
  echo "❌ Erro: Domínio não encontrado"
  exit 1
fi

WEBHOOK_URL="https://$DOMAIN/api/v1/a681330106f7d54af7effd684fb63b9484858acc/vega/webhook"

echo "📍 URL do Webhook:"
echo "$WEBHOOK_URL"
echo ""

echo "📤 Enviando transação de teste..."
echo ""

RESPONSE=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X POST \
  "$WEBHOOK_URL" \
  -H 'Content-Type: application/json' \
  -d '{
    "status": "APPROVED",
    "transaction_id": "TEST'$(date +%s)'",
    "total_price": "9900",
    "updated_at": "'$(date -u +%Y-%m-%dT%H:%M:%SZ)'",
    "customer": {
      "name": "João da Silva Teste",
      "email": "teste@example.com",
      "document": "12345678900"
    },
    "address": {
      "city": "São Paulo",
      "street": "Rua dos Testes",
      "number": "123",
      "district": "Centro"
    }
  }')

HTTP_BODY=$(echo "$RESPONSE" | sed -n '1,/HTTP_STATUS/p' | sed '$d')
HTTP_STATUS=$(echo "$RESPONSE" | grep -o "HTTP_STATUS:[0-9]*" | cut -d':' -f2)

echo "📥 Resposta do servidor (Status: $HTTP_STATUS):"
echo "$HTTP_BODY" | jq '.' 2>/dev/null || echo "$HTTP_BODY"
echo ""

if [ "$HTTP_STATUS" = "200" ]; then
  echo "✅ Webhook funcionou! Transação criada no banco de dados."
  echo ""
  echo "🔍 Verificando dados no banco..."
  echo ""
  npx prisma db execute --stdin <<< "SELECT id, \"externalId\", document, status, \"paidAmount\" FROM \"Transaction\" ORDER BY id DESC LIMIT 1;" 2>/dev/null
else
  echo "❌ Erro no webhook (Status: $HTTP_STATUS)"
fi

echo ""
echo "================================================"
echo "✅ Teste concluído!"
