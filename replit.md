# Localize App (Rastreio de Pedidos)

## Overview
Projeto full-stack para rastreamento de pedidos com sistema de pagamento PIX. O projeto consiste em uma API backend (Node.js/Express) e um frontend (Svelte).

**Data de Extração**: 30 de Outubro de 2025

## Tipo de Projeto
- **Backend**: Node.js + Express.js + Prisma ORM + PostgreSQL
- **Frontend**: Svelte + Vite
- **Funcionalidade Principal**: Sistema de rastreamento de pedidos com integração de pagamento PIX e envio de emails

## Estrutura do Projeto
```
extracted_project/
├── backend/          # API REST com Express.js
│   ├── index.js      # Servidor principal
│   ├── package.json  # Dependências do backend
│   └── prisma/       # Schema do banco de dados
│       └── schema.prisma
├── front/            # Frontend com Svelte
│   ├── src/          # Código fonte
│   ├── public/       # Assets estáticos
│   ├── package.json  # Dependências do frontend
│   └── vite.config.js
└── docker-compose.yaml
```

## Funcionalidades Principais
1. **API de Rastreamento**: Consulta de transações por documento
2. **Sistema de Pagamento**: Integração com PIX
3. **Envio de Emails**: Notificações via Mailgun ou Nodemailer
4. **Banco de Dados**: PostgreSQL com Prisma ORM
5. **Frontend Responsivo**: Interface em Svelte para rastreamento

## Dependências Principais

### Backend
- Express.js (servidor web)
- Prisma (ORM para PostgreSQL)
- Axios (requisições HTTP)
- Nodemailer + Mailgun (envio de emails)
- CORS (segurança)

### Frontend
- Svelte 4.x (framework)
- Vite 5.x (build tool)
- Axios (requisições HTTP)
- date-fns (manipulação de datas)

## Banco de Dados (Schema Prisma)
- **Transaction**: Transações de pagamento
- **Customer**: Dados dos clientes
- **Address**: Endereços dos clientes

## Variáveis de Ambiente Necessárias

### Backend (.env)
- `DATABASE_URL`: URL de conexão PostgreSQL
- `MAIL_PROVIDER`: Provedor de email (ex: Gmail)
- `SEND_MAIL`: Email remetente
- `MAIL_SECRET`: Senha/token do email
- `MAILGUN_SECRET`: API key do Mailgun
- `DOMAIN_MAILGUN`: Domínio do Mailgun

### Frontend (.env)
- `VITE_API_URL`: URL da API backend
- `VITE_CHECKOUT_URL`: URL do checkout

## Recent Changes
- 30/10/2025: Projeto extraído do arquivo ZIP e configurado no Replit
- Bug crítico corrigido: Renomeada variável `document` para `customerDocument` para evitar conflito com objeto global do navegador
- Configurado Vite para porta 5000 com hosts permitidos (.replit.dev, .repl.co)
- Backend configurado na porta 3001
- Banco de dados PostgreSQL configurado com Prisma
- Workflow configurado para iniciar backend e frontend automaticamente
- Dependências instaladas e projeto totalmente funcional

## Notas Técnicas
- O backend usa Prisma para gerenciar o banco de dados PostgreSQL
- O frontend está configurado para rodar na porta 5000
- Backend roda na porta 3001
- Sistema de email dual (Nodemailer e Mailgun) - requer configuração de credenciais
- API possui endpoint de webhook para pagamentos PIX
- Aplicação totalmente funcional e pronta para uso
