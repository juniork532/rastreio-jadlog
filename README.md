# 📦 Sistema de Rastreamento de Pedidos JADLOG

Sistema completo de rastreamento de pedidos com integração de pagamento PIX.

## ✅ Status do Sistema

**🎉 Sistema 100% Funcional!**
- ✅ Frontend e Backend rodando na porta 5000
- ✅ Banco de dados PostgreSQL configurado
- ✅ Webhook de pagamentos funcionando
- ✅ Interface JADLOG responsiva

## 🚀 Tecnologias

### Backend
- Node.js + Express.js
- Prisma ORM
- PostgreSQL (Replit/Neon)
- Nodemailer + Mailgun (envio de emails - opcional)

### Frontend
- Svelte 4.x
- Vite 5.x
- Axios para requisições HTTP
- date-fns para manipulação de datas

## 📋 Estrutura do Projeto

```
.
├── index.js              # Servidor Express (API + serve frontend)
├── start.sh              # Script de inicialização (build + start)
├── prisma/
│   └── schema.prisma     # Schema do banco de dados
├── front/                # Aplicação Svelte
│   ├── src/
│   │   ├── App.svelte    # Componente principal
│   │   └── main.js
│   ├── dist/             # Build do frontend (servido pelo Express)
│   ├── public/           # Assets estáticos
│   └── vite.config.js    # Configuração do Vite
├── test-webhook.sh       # Script de teste do webhook
├── WEBHOOK_INFO.md       # Documentação do webhook
└── .env.example          # Exemplo de configuração
```

## 🔧 Configuração

### Variáveis de Ambiente (Opcional)

O sistema **funciona sem configuração de email**. Para habilitar envio de emails, configure:

**Opção 1: Gmail**
```bash
MAIL_PROVIDER=gmail
SEND_MAIL=seu-email@gmail.com
MAIL_SECRET=sua-senha-de-app
```

**Opção 2: Mailgun**
```bash
MAIL_PROVIDER=mailgun
SEND_MAIL=noreply@seudominio.com
MAILGUN_SECRET=sua-api-key
DOMAIN_MAILGUN=seudominio.com
```

**URL do Frontend (para links nos emails)**
```bash
DOMAIN_FRONT=https://seu-dominio.replit.dev
```

## 🏃 Como Executar

O sistema já está rodando! Para reiniciar:

```bash
bash start.sh
```

O script automaticamente:
1. Builda o frontend (Svelte)
2. Inicia o servidor na porta 5000
3. Serve API + Frontend na mesma porta

## 💾 Banco de Dados

O projeto usa PostgreSQL com Prisma ORM. O schema define:

- **Transaction** - Transações de pagamento
- **Customer** - Dados dos clientes
- **Address** - Endereços de entrega

### Comandos úteis:

```bash
# Gerar cliente Prisma
npx prisma generate

# Sincronizar schema com banco
npx prisma db push

# Visualizar banco de dados
npx prisma studio
```

## 🌐 Endpoints da API

### GET `/api/v1/status`
Verifica o status da API

### POST `/api/v1/a681330106f7d54af7effd684fb63b9484858acc/pix/document`
Consulta transação por CPF/CNPJ
- Body: `{ "document": "12345678900" }`

### POST `/api/v1/a681330106f7d54af7effd684fb63b9484858acc/vega/webhook`
**Webhook principal** para receber notificações de pagamento

**Formato do Payload:**
```json
{
  "status": "APPROVED",
  "transaction_id": "TEST123",
  "total_price": "99.00",
  "updated_at": "2025-10-30T02:50:16.000Z",
  "customer": {
    "name": "João Silva",
    "email": "teste@example.com",
    "document": "12345678900"
  },
  "address": {
    "city": "São Paulo",
    "street": "Rua Teste",
    "number": "123",
    "district": "Centro"
  }
}
```

**Resposta de Sucesso (200):**
```json
{
  "id": 1,
  "externalId": "TEST123",
  "document": "12345678900",
  "status": "APPROVED",
  "paidAmount": 9900,
  "paidAt": "2025-10-30T02:50:16.000Z",
  "customerId": 1
}
```

## 🧪 Testando o Webhook

Execute o script de teste incluído:

```bash
bash test-webhook.sh
```

**Resultado esperado:**
```
✅ Webhook funcionou! Transação criada no banco de dados.
```

## 📝 Funcionalidades

- ✅ Rastreamento de pedidos por CPF/CNPJ
- ✅ Integração com sistema de pagamento PIX
- ✅ Envio automático de emails de rastreamento
- ✅ Interface responsiva e amigável
- ✅ Validação de CPF
- ✅ Busca de cidades próximas para estimativa de entrega

## 🎨 Frontend

O frontend é uma aplicação Svelte que oferece:

- Formulário de consulta de rastreamento
- Visualização do status do pedido
- Timeline de entrega
- Integração com checkout para tentativas de entrega

## 🔒 Segurança

- Validação de CPF integrada
- CORS configurado
- Variáveis sensíveis gerenciadas via environment variables
- Tokens de rastreamento codificados em base64
