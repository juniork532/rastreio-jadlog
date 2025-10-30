# Sistema de Rastreamento de Pedidos JADLOG

Sistema completo de rastreamento de pedidos com integração de pagamento PIX.

## 🚀 Tecnologias

### Backend
- Node.js + Express.js
- Prisma ORM
- PostgreSQL
- Nodemailer + Mailgun (envio de emails)

### Frontend
- Svelte 4.x
- Vite 5.x
- Axios para requisições HTTP
- date-fns para manipulação de datas

## 📋 Estrutura do Projeto

```
.
├── index.js              # Servidor backend (Express)
├── prisma/
│   └── schema.prisma     # Schema do banco de dados
├── front/                # Aplicação frontend
│   ├── src/
│   │   ├── App.svelte    # Componente principal
│   │   └── main.js
│   ├── public/           # Assets estáticos
│   └── vite.config.js    # Configuração do Vite
└── start.sh              # Script de inicialização
```

## 🔧 Configuração

### Variáveis de Ambiente Necessárias

O projeto utiliza as seguintes variáveis de ambiente:

**Backend:**
- `DATABASE_URL` - URL de conexão PostgreSQL (já configurado)
- `MAIL_PROVIDER` - Provedor de email (ex: gmail)
- `SEND_MAIL` - Email remetente
- `MAIL_SECRET` - Senha/token do email
- `MAILGUN_SECRET` - API key do Mailgun
- `DOMAIN_MAILGUN` - Domínio do Mailgun

**Frontend (.env em front/):**
- `VITE_API_URL` - URL da API backend
- `VITE_CHECKOUT_URL` - URL do checkout de pagamento

## 🏃 Como Executar

O projeto está configurado com um workflow que inicia automaticamente:

1. Backend na porta 3001
2. Frontend na porta 5000

Para reiniciar manualmente:
```bash
bash start.sh
```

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

### POST `/api/v1/a681330106f7d54af7effd684fb63b9484858acc/webhook/vega`
Webhook para receber notificações de pagamento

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
