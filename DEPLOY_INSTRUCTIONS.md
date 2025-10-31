# 🚀 Deploy Seguro - Correção Webhook

## ✅ Correção Aplicada
Webhook principal agora aceita "approved" em qualquer formato (maiúsculo/minúsculo), igualando ao webhook Vega.

---

## 📋 Instruções de Deploy

### **Passo 1: Commit e Push (Local - Replit)**
```bash
git add index.js
git commit -m "Fix: webhook principal aceita 'approved' case-insensitive"
git push origin main
```

---

### **Passo 2: Conectar no Servidor**
```bash
ssh root@165.22.145.74
```

---

### **Passo 3: Fazer Pull das Mudanças (mantém .env)**
```bash
cd /var/www/jadlog
git pull origin main
```

**✅ SEGURO:** O `git pull` NÃO sobrescreve arquivos `.env` porque eles estão no `.gitignore`

---

### **Passo 4: Instalar Dependências (se necessário)**
```bash
npm install
```

---

### **Passo 5: Rebuild Frontend**
```bash
cd front
npm run build
cd ..
```

---

### **Passo 6: Reiniciar Aplicação**
```bash
pm2 restart jadlog-app
```

---

### **Passo 7: Verificar Status**
```bash
pm2 status
pm2 logs jadlog-app --lines 50
```

Procure por:
- ✅ `✅ Servidor rodando na porta 3000`
- ✅ `⏰ Cron job de emails diários configurado`
- ❌ Nenhum erro de conexão com banco

---

### **Passo 8: Testar Webhook**
Envie um teste com status "approved" (minúsculo) e verifique os logs:
```bash
pm2 logs jadlog-app --lines 20
```

Deve aparecer:
```
✅ Pagamento aprovado - Email será enviado pelo sistema diário
```

---

## 🔍 Arquivos .env Protegidos

Os seguintes arquivos **NÃO serão alterados** no deploy:
- `/var/www/jadlog/.env` (backend)
- `/var/www/jadlog/front/.env` (frontend)

Eles permanecem com as configurações de produção.

---

## ⚠️ Em Caso de Problemas

Se algo der errado:
```bash
pm2 logs jadlog-app --err --lines 100
```

Para voltar à versão anterior:
```bash
git reset --hard HEAD~1
pm2 restart jadlog-app
```

---

## 📊 Status Esperado

Após deploy bem-sucedido:
- ✅ Site funcionando em https://rastreioagora.blog
- ✅ Webhooks aceitando "approved" e "APPROVED"
- ✅ Cron job rodando às 10h diariamente
- ✅ Banco Neon conectado
- ✅ Emails sendo enviados
