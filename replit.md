# Localize App (Rastreio de Pedidos JADLOG)

## Overview
Sistema full-stack de rastreamento de pedidos com integração PIX. Backend serve tanto a API REST quanto o frontend buildado na **porta 5000**, tornando o webhook acessível externamente.

**Status**: ✅ 100% Funcional  
**Data de Setup**: 30 de Outubro de 2025

## Tipo de Projeto
- **Backend**: Node.js + Express.js + Prisma ORM + PostgreSQL (Replit/Neon)
- **Frontend**: Svelte + Vite (buildado e servido pelo Express)
- **Funcionalidade Principal**: Rastreamento de pedidos com webhook PIX e emails opcionais

## Arquitetura Atual
**Sistema Unificado na Porta 5000:**
- Express serve API REST (`/api/v1/*`)
- Express serve frontend buildado (Svelte)
- Webhook acessível externamente
- PostgreSQL via Replit (sem necessidade de configuração externa)

## Estrutura do Projeto
```
.
├── index.js              # Servidor Express (API + serve frontend)
├── start.sh              # Build frontend + start servidor
├── package.json          # Dependências do backend
├── prisma/
│   └── schema.prisma     # Schema do banco (Transaction, Customer, Address)
├── front/                # Frontend Svelte
│   ├── src/
│   │   └── App.svelte    # Componente principal
│   ├── dist/             # Build do frontend (servido pelo Express)
│   ├── public/           # Assets estáticos
│   └── vite.config.js
├── test-webhook.sh       # Script de teste do webhook
├── WEBHOOK_INFO.md       # Documentação do webhook
└── .env.example          # Exemplo de configuração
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

## 🚀 Deploy

Este projeto está preparado para deploy em:
- **DigitalOcean Droplet (VPS)**: Guia completo em `DEPLOY_DROPLET.md`
- **DigitalOcean App Platform**: Guia em `DEPLOY_DIGITALOCEAN.md`

### Arquivos de Deploy
- `setup-droplet.sh`: Script automatizado de configuração do servidor
- `DEPLOY_DROPLET.md`: Guia passo a passo completo
- `.env.example`: Template de variáveis de ambiente

## Recent Changes

### 30/10/2025 - Preparação para Deploy Completo
1. ✅ **Guias de deploy criados**: Documentação completa
   - DEPLOY_DROPLET.md: Deploy em VPS (Droplet)
   - DEPLOY_DIGITALOCEAN.md: Deploy em App Platform
   - setup-droplet.sh: Script de configuração automatizada
2. ✅ **Package.json configurado**: Scripts de build e produção
   - `npm run build`: Build do frontend
   - `npm run db:push`: Migrations do banco
   - `postinstall`: Gera Prisma Client automaticamente

### 30/10/2025 - Sistema de Emails Diários Automáticos com UTM Tracking
1. ✅ **Sistema de emails diários implementado**: Automação completa
   - Cron job rodando diariamente às 10h (America/Sao_Paulo)
   - 7 templates de email diferentes (dia 1 ao dia 7)
   - Progressão sequencial: dia 1 → 2 → 3 → 4 → 5 → 6 → 7
   - Valor fixo: R$ 27,90 em todos os emails
   - UTM tracking único por email (email_dia1 até email_dia7)
   - Email inicial removido (não envia no momento da compra)
   - Endpoint de teste: `/api/v1/.../test-daily-emails`

### 30/10/2025 - Analytics e Configurações Finais
1. ✅ **Microsoft Clarity integrado**: Analytics de comportamento do usuário
   - Project ID: r4qrxvkbb9
   - Script adicionado ao `<head>` do HTML
   - Rastreamento de cliques, scrolls e interações

### 30/10/2025 - Configuração Mailgun e Link de Checkout
1. ✅ **Mailgun configurado**: Email automático funcionando 100%
   - Domínio: rastreiodomomento.com
   - Remetente: noreply@rastreiodomomento.com
   - Testado com sucesso (vini62369@gmail.com)
2. ✅ **Link de checkout atualizado**: https://pay.k02bluebird.fr/meABG9d49WbZ6Ea
   - Usado na funcionalidade de "Tentativa de Entrega"
   - Aparece quando pedido passa de 3 dias sem entrega
3. ✅ **Sistema de tentativas de entrega**: Totalmente funcional
   - Modal automático quando carteiro não encontra ninguém
   - Tracking de tentativas (segunda, terceira, quarta, quinta)
   - Botão direciona para novo link de checkout

### 30/10/2025 - Setup e Correções Críticas
1. ✅ **Projeto extraído** do arquivo ZIP e configurado
2. ✅ **Bug crítico corrigido**: Variável `document` → `customerDocument` (conflito com objeto global)
3. ✅ **Arquitetura redesenhada**: De dual-port (3001+5000) para single-port (5000)
   - Backend agora serve frontend buildado
   - Webhooks acessíveis externamente
4. ✅ **Banco PostgreSQL** configurado (Replit/Neon - sem signup externo)
5. ✅ **Email tornado opcional**: Sistema funciona sem configuração de email
6. ✅ **Webhook testado e funcionando**: Status 200, transações sendo salvas
7. ✅ **Limpeza de projeto**: Removidos arquivos Docker, yarn.lock, temporários
8. ✅ **Documentação atualizada**: README.md com instruções completas

## Notas Técnicas

### Decisões de Arquitetura
- **Porta Única (5000)**: Replit expõe apenas uma porta externamente. Backend serve tanto API quanto frontend buildado para permitir webhooks externos.
- **Email Opcional**: Sistema funciona sem configuração de email (útil para testes). Token de rastreio aparece nos logs quando email não está configurado.
- **Build no Start**: Frontend é buildado automaticamente no `start.sh` antes do servidor iniciar.
- **URLs Relativas**: Frontend usa URLs relativas (`/api/v1/...`) para chamar a API.

### Configuração
- **Banco de Dados**: Automático via Replit (DATABASE_URL já configurado)
- **Email** (Opcional): Gmail ou Mailgun - ver `.env.example`
- **Webhook**: Testável via `bash test-webhook.sh`

### Endpoints Principais
- `GET /api/v1/status` - Status da API
- `POST /api/v1/.../pix/document` - Consultar por CPF
- `POST /api/v1/.../vega/webhook` - Webhook PIX (ativo)
