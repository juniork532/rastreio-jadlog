# 🚀 Deploy no DigitalOcean App Platform

Este guia mostra como fazer deploy do sistema de rastreamento JADLOG no DigitalOcean App Platform.

## 📋 Pré-requisitos

1. Conta no DigitalOcean (ganhe $200 de crédito: https://try.digitalocean.com/freetrialoffer/)
2. Código no GitHub (repositório público ou privado)
3. Domínio configurado (opcional, mas recomendado)

---

## 💰 Custos Estimados

- **App Web Service**: ~$5/mês (Basic)
- **PostgreSQL Managed Database**: ~$15/mês (Basic)
- **Total**: ~$20/mês

Com $200 de crédito grátis, você tem **10 meses grátis**!

---

## 🔧 Passo 1: Preparar o Repositório GitHub

### 1.1 Criar repositório no GitHub
```bash
git init
git add .
git commit -m "Preparando para deploy"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/SEU_REPO.git
git push -u origin main
```

### 1.2 Verificar arquivos necessários
✅ `package.json` com scripts de build
✅ `prisma/schema.prisma` com models do banco
✅ `front/` com código do frontend Svelte
✅ `index.js` com servidor Express

---

## 🎯 Passo 2: Criar App no DigitalOcean

### 2.1 Acessar App Platform
1. Acesse: https://cloud.digitalocean.com/apps
2. Clique em **"Create App"**

### 2.2 Conectar GitHub
1. Selecione **GitHub**
2. Autorize o DigitalOcean a acessar seus repositórios
3. Selecione o repositório do projeto
4. Escolha a branch **main**
5. Marque **"Autodeploy"** (deploy automático em cada push)

### 2.3 Configurar Web Service
O DigitalOcean detecta automaticamente que é um app Node.js.

**Configurações:**
- **Name**: `jadlog-tracking` (ou o nome que preferir)
- **Region**: New York (ou mais próximo de você)
- **Instance Size**: Basic ($5/mês)
- **Instance Count**: 1

**Build Command:**
```bash
npm install && npm run build
```

**Run Command:**
```bash
npm start
```

**Environment Variables** (adicionar depois no Passo 4)

---

## 🗄️ Passo 3: Criar Banco de Dados PostgreSQL

### 3.1 Adicionar Database ao App
1. No App que você criou, clique em **"Components"** → **"Add Component"**
2. Selecione **"Database"**
3. Escolha **"PostgreSQL"**
4. Configurações:
   - **Name**: `jadlog-db`
   - **Version**: PostgreSQL 14 (ou mais recente)
   - **Region**: Same as app (mesmo que o app)
   - **Size**: Basic ($15/mês)

### 3.2 Aguardar criação
O DigitalOcean leva ~3-5 minutos para criar o banco.

### 3.3 Obter DATABASE_URL
Após criado, o DigitalOcean automaticamente cria a variável `DATABASE_URL` no seu app.

---

## 🔐 Passo 4: Configurar Variáveis de Ambiente

### 4.1 No App Settings → Environment Variables
Adicione todas as variáveis abaixo:

#### **Banco de Dados** (já criada automaticamente)
```
DATABASE_URL=${db.DATABASE_URL}
```

#### **Mailgun** (Email)
```
MAIL_PROVIDER=mailgun
SEND_MAIL=true
MAILGUN_SECRET=seu_mailgun_secret_key
DOMAIN_MAILGUN=rastreiodomomento.com
```

Para obter MAILGUN_SECRET:
1. Acesse: https://app.mailgun.com
2. Vá em **Sending** → **Domain Settings** → **SMTP Credentials**
3. Copie a **API Key**

#### **Frontend Domain**
```
DOMAIN_FRONT=https://seu-app.ondigitalocean.app
```
(Substitua pelo domínio real após o deploy)

#### **Session**
```
SESSION_SECRET=alguma_string_aleatoria_super_secreta_12345
```

#### **Porta**
```
PORT=8080
```
⚠️ **IMPORTANTE**: DigitalOcean App Platform usa porta `8080` por padrão.

---

## 📊 Passo 5: Migrar Banco de Dados

### 5.1 Conectar ao Console do App
1. No DigitalOcean App → **Console**
2. Ou use o terminal local com DATABASE_URL

### 5.2 Executar migration
```bash
npm run db:push
```

Este comando:
- Conecta ao PostgreSQL do DigitalOcean
- Cria todas as tabelas (Customer, Address, Transaction)
- Configura relações e índices

---

## 🌐 Passo 6: Configurar Domínio (Opcional)

### 6.1 Adicionar domínio customizado
1. No App → **Settings** → **Domains**
2. Clique **"Add Domain"**
3. Digite seu domínio: `rastreiodomomento.com`

### 6.2 Configurar DNS
No seu provedor de domínio (Registro.br, GoDaddy, etc):

**Adicione registro CNAME:**
```
Type: CNAME
Name: @ (ou rastreiodomomento)
Value: seu-app.ondigitalocean.app
TTL: 3600
```

### 6.3 SSL Automático
DigitalOcean configura SSL automaticamente (pode levar 5-10 minutos).

---

## ✅ Passo 7: Verificar Deploy

### 7.1 Acessar o App
1. No DigitalOcean App → **Live App**
2. Ou acesse: `https://seu-app.ondigitalocean.app`

### 7.2 Testar funcionalidades
- [ ] Página inicial carrega
- [ ] Consulta de CPF funciona
- [ ] Emails diários estão agendados (verificar logs)
- [ ] Clarity analytics funcionando

### 7.3 Verificar Logs
1. No App → **Runtime Logs**
2. Procure por: `⏰ Cron job de emails diários configurado`
3. Verifique se não há erros

---

## 🔄 Passo 8: Deploys Futuros

### 8.1 Deploy Automático
Toda vez que você fizer push para `main`:
```bash
git add .
git commit -m "Sua mensagem"
git push origin main
```

O DigitalOcean automaticamente:
1. Detecta o push
2. Faz rebuild do app
3. Atualiza em produção
4. Zero downtime!

### 8.2 Deploy Manual
1. No App → **Settings** → **Actions**
2. Clique **"Force Rebuild and Deploy"**

---

## 📋 Checklist Final

Antes de considerar o deploy completo:

- [ ] App está rodando sem erros
- [ ] Banco de dados conectado
- [ ] Emails de teste enviados via Mailgun
- [ ] Cron job rodando (verificar logs às 10h)
- [ ] Frontend carregando corretamente
- [ ] Domínio customizado configurado (se aplicável)
- [ ] SSL ativo (cadeado verde no navegador)
- [ ] Microsoft Clarity rastreando (verificar dashboard)

---

## 🆘 Troubleshooting

### Erro: "Port already in use"
**Solução**: Certifique-se que `PORT=8080` está nas variáveis de ambiente.

### Erro: "Cannot connect to database"
**Solução**: 
1. Verifique se DATABASE_URL está configurada
2. Rode `npm run db:push` no console do app

### Frontend não carrega
**Solução**:
1. Verifique se `npm run build` foi executado
2. Logs devem mostrar: "🔨 Buildando frontend..."

### Emails não estão sendo enviados
**Solução**:
1. Verifique MAILGUN_SECRET e DOMAIN_MAILGUN
2. Teste manualmente: `GET /api/v1/.../test-daily-emails`
3. Verifique logs do Mailgun

### Cron não está rodando
**Solução**:
1. Cron roda todo dia às 10h (America/Sao_Paulo)
2. Verifique timezone do servidor: pode estar em UTC
3. Adicione variável: `TZ=America/Sao_Paulo`

---

## 📞 Suporte DigitalOcean

- **Documentação**: https://docs.digitalocean.com/products/app-platform/
- **Community**: https://www.digitalocean.com/community
- **Suporte**: Ticket dentro da conta

---

## 🎉 Pronto!

Seu sistema de rastreamento JADLOG está no ar! 🚀

**Próximos passos:**
1. Monitore os logs diariamente
2. Verifique conversões no Clarity
3. Analise UTMs para otimizar emails
4. Considere upgrade se tráfego aumentar

---

## 💡 Dicas de Otimização

### Performance
- Considere CDN da DigitalOcean para assets estáticos
- Use connection pooling no PostgreSQL (já configurado)
- Monitor usage e faça upgrade se necessário

### Segurança
- Nunca commite secrets no GitHub
- Use variáveis de ambiente para tudo sensível
- Mantenha dependências atualizadas

### Custos
- Monitore uso no Dashboard
- Configure alertas de billing
- Downgrade se tráfego for baixo

**Sucesso no seu projeto! 💪**
