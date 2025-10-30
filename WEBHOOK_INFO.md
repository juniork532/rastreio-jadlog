# 🔔 Webhooks do Sistema de Rastreamento

## URLs dos Webhooks

Seu domínio Replit: `https://a228e153-a04a-43ee-9ab9-1d3c66f0058a-00-3hbh3qgh6ft85.worf.replit.dev`

### Webhook 1: Genérico
```
POST https://a228e153-a04a-43ee-9ab9-1d3c66f0058a-00-3hbh3qgh6ft85.worf.replit.dev/api/v1/a681330106f7d54af7effd684fb63b9484858acc/webhook
```

**Payload esperado:**
```json
{
  "status": "APPROVED",
  "customer": {
    "cpf": "12345678900",
    "email": "cliente@email.com"
  }
}
```

**O que faz:**
- Valida se status é "APPROVED"
- Envia email de confirmação para o cliente
- Retorna sucesso

---

### Webhook 2: Vega (PIX) - PRINCIPAL ⭐
```
POST https://a228e153-a04a-43ee-9ab9-1d3c66f0058a-00-3hbh3qgh6ft85.worf.replit.dev/api/v1/a681330106f7d54af7effd684fb63b9484858acc/vega/webhook
```

**Payload esperado:**
```json
{
  "status": "APPROVED",
  "transaction_id": "123456",
  "total_price": "10000",
  "updated_at": "2025-10-30T12:00:00Z",
  "customer": {
    "name": "João Silva",
    "email": "joao@email.com",
    "document": "12345678900"
  },
  "address": {
    "city": "São Paulo",
    "street": "Rua Exemplo",
    "number": "123",
    "district": "Centro"
  }
}
```

**O que faz:**
1. ✅ Valida se status é "APPROVED"
2. 💾 Cria/Atualiza cliente no banco de dados
3. 💾 Salva endereço do cliente
4. 💾 Registra a transação com todos os dados
5. 📧 Envia email de rastreamento para o cliente
6. ✅ Retorna os dados da transação criada

---

## 📧 Email Enviado

Quando o webhook é processado com sucesso, um email é enviado automaticamente para o cliente com:

- **Assunto**: "Acompanhe o seu pedido"
- **Conteúdo**: Email HTML com botão de rastreamento
- **Link**: Direciona para o frontend com token de rastreamento

### Token de Rastreamento
O token é gerado no formato: `base64(CPF;EMAIL)`

Exemplo de URL gerada:
```
https://seu-dominio.replit.dev/?token=MTIzNDU2Nzg5MDA7am9hb0BlbWFpbC5jb20=
```

---

## 🔑 Segurança

A rota do webhook possui um token de segurança na URL:
```
/api/v1/a681330106f7d54af7effd684fb63b9484858acc/...
```

Este token (`a681330106f7d54af7effd684fb63b9484858acc`) serve como autenticação básica.

---

## 🧪 Como Testar

### Usando cURL:

```bash
curl -X POST \
  https://a228e153-a04a-43ee-9ab9-1d3c66f0058a-00-3hbh3qgh6ft85.worf.replit.dev/api/v1/a681330106f7d54af7effd684fb63b9484858acc/vega/webhook \
  -H 'Content-Type: application/json' \
  -d '{
    "status": "APPROVED",
    "transaction_id": "TEST123",
    "total_price": "5000",
    "updated_at": "2025-10-30T12:00:00Z",
    "customer": {
      "name": "Teste Silva",
      "email": "teste@email.com",
      "document": "12345678900"
    },
    "address": {
      "city": "São Paulo",
      "street": "Rua Teste",
      "number": "100",
      "district": "Centro"
    }
  }'
```

### Usando JavaScript:

```javascript
fetch('https://a228e153-a04a-43ee-9ab9-1d3c66f0058a-00-3hbh3qgh6ft85.worf.replit.dev/api/v1/a681330106f7d54af7effd684fb63b9484858acc/vega/webhook', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    status: 'APPROVED',
    transaction_id: 'TEST123',
    total_price: '5000',
    updated_at: new Date().toISOString(),
    customer: {
      name: 'Teste Silva',
      email: 'teste@email.com',
      document: '12345678900'
    },
    address: {
      city: 'São Paulo',
      street: 'Rua Teste',
      number: '100',
      district: 'Centro'
    }
  })
})
.then(res => res.json())
.then(data => console.log(data));
```

---

## 📝 Observações Importantes

1. **Formato do Preço**: O campo `total_price` deve ser string sem ponto decimal (ex: "10000" = R$ 100,00)
2. **Status**: Apenas transações com status "APPROVED" são processadas
3. **Email**: Requer configuração de credenciais de email (Mailgun ou Gmail)
4. **Duplicatas**: O sistema usa `connectOrCreate` para evitar duplicação de clientes

---

## 🔍 Monitoramento

Para ver as transações criadas:
```bash
npx prisma studio
```

Para ver logs do backend:
```bash
# Os logs aparecem no console do workflow "app"
```
