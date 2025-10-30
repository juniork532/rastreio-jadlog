# 🚀 Deploy no DigitalOcean Droplet (VPS)

Este guia mostra como fazer deploy completo do sistema JADLOG em um Droplet da DigitalOcean.

## 💰 Custo Total: ~$12/mês

- **Droplet 2GB RAM**: $12/mês
- **PostgreSQL**: Grátis (instalado no mesmo servidor)
- **Nginx**: Grátis
- **SSL Let's Encrypt**: Grátis

Com $200 de crédito grátis = **16+ meses grátis!**

---

## 📋 O que você vai configurar

✅ Ubuntu 22.04 LTS  
✅ Node.js 20  
✅ PostgreSQL 14  
✅ Nginx (proxy reverso)  
✅ PM2 (mantém app sempre rodando)  
✅ SSL/HTTPS automático (Let's Encrypt)  
✅ Firewall configurado  
✅ Deploy automatizado via Git  

---

## 🎯 Passo 1: Criar Droplet

### 1.1 Acessar DigitalOcean
1. Acesse: https://cloud.digitalocean.com/droplets
2. Clique em **"Create Droplet"**

### 1.2 Escolher Configurações

**Choose an image:**
- Distribution: **Ubuntu 22.04 LTS**

**Choose Size:**
- CPU: **Regular (2 GB / 1 CPU)** - $12/mês
- Ou: **Basic (1 GB / 1 CPU)** - $6/mês (para teste)

**Choose a datacenter region:**
- **New York** (mais próximo do Brasil)
- Ou qualquer região que preferir

**Authentication:**
- **SSH Key** (recomendado) ou **Password**
- Se SSH: adicione sua chave pública
- Se Password: crie uma senha forte

**Hostname:**
- `jadlog-tracking` (ou o nome que preferir)

### 1.3 Criar Droplet
Clique em **"Create Droplet"**. Leva ~60 segundos.

### 1.4 Anotar IP
Após criado, copie o **IP público** (ex: `159.89.123.45`)

---

## 🔐 Passo 2: Conectar ao Droplet

### 2.1 Via SSH (Mac/Linux)
```bash
ssh root@SEU_IP_AQUI
```

### 2.2 Via SSH (Windows)
Use **PuTTY** ou **Windows Terminal**:
```bash
ssh root@SEU_IP_AQUI
```

### 2.3 Primeira conexão
Digite `yes` para aceitar a fingerprint.

---

## ⚙️ Passo 3: Configurar Servidor (Automático)

Eu criei um script que faz TUDO automaticamente!

### 3.1 No seu Droplet, execute:

```bash
# Baixar script de setup
curl -o setup.sh https://raw.githubusercontent.com/SEU_USUARIO/SEU_REPO/main/setup-droplet.sh

# Dar permissão de execução
chmod +x setup.sh

# Executar (vai levar ~5 minutos)
./setup.sh
```

**O script vai instalar:**
- ✅ Node.js 20
- ✅ PostgreSQL 14
- ✅ Nginx
- ✅ PM2
- ✅ Certbot (SSL)
- ✅ Configurar firewall

---

## 📦 Passo 4: Deploy do Código

### 4.1 Clonar repositório
```bash
cd /var/www
git clone https://github.com/SEU_USUARIO/SEU_REPO.git jadlog
cd jadlog
```

### 4.2 Instalar dependências
```bash
# Backend
npm install

# Frontend
cd front
npm install
cd ..
```

### 4.3 Criar arquivo .env
```bash
nano .env
```

Cole o seguinte (edite os valores):
```env
# Banco de Dados
DATABASE_URL=postgresql://jadlog_user:SUA_SENHA_AQUI@localhost:5432/jadlog_db

# Servidor
PORT=5000
NODE_ENV=production

# Email - Mailgun
MAIL_PROVIDER=mailgun
SEND_MAIL=true
MAILGUN_SECRET=sua_chave_mailgun_aqui
DOMAIN_MAILGUN=rastreiodomomento.com

# Frontend
DOMAIN_FRONT=https://seudominio.com

# Session
SESSION_SECRET=string_super_secreta_aleatoria_12345

# PostgreSQL
PGDATABASE=jadlog_db
PGHOST=localhost
PGPASSWORD=SUA_SENHA_AQUI
PGPORT=5432
PGUSER=jadlog_user
```

Salvar: `Ctrl+O`, `Enter`, `Ctrl+X`

---

## 🗄️ Passo 5: Configurar PostgreSQL

### 5.1 Criar usuário e banco
```bash
# Entrar no PostgreSQL
sudo -u postgres psql

# Dentro do PostgreSQL, execute:
CREATE USER jadlog_user WITH PASSWORD 'SUA_SENHA_FORTE_AQUI';
CREATE DATABASE jadlog_db OWNER jadlog_user;
GRANT ALL PRIVILEGES ON DATABASE jadlog_db TO jadlog_user;
\q
```

### 5.2 Rodar migrations
```bash
cd /var/www/jadlog
npm run db:push
```

Deve aparecer:
```
✅ Your database is now in sync with your Prisma schema.
```

---

## 🏗️ Passo 6: Build do Frontend

```bash
cd /var/www/jadlog
npm run build
```

Deve criar a pasta `front/dist/` com os arquivos estáticos.

---

## 🚀 Passo 7: Configurar PM2 (Mantém app rodando)

### 7.1 Iniciar app com PM2
```bash
cd /var/www/jadlog
pm2 start index.js --name jadlog-app
```

### 7.2 Configurar inicialização automática
```bash
# Salvar configuração
pm2 save

# Auto-start no boot
pm2 startup
# Copie e execute o comando que aparecer
```

### 7.3 Verificar status
```bash
pm2 status
pm2 logs jadlog-app
```

Deve mostrar: `status: online`

---

## 🌐 Passo 8: Configurar Nginx

### 8.1 Criar configuração do site
```bash
sudo nano /etc/nginx/sites-available/jadlog
```

Cole (substitua `seudominio.com`):
```nginx
server {
    listen 80;
    server_name seudominio.com www.seudominio.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Salvar: `Ctrl+O`, `Enter`, `Ctrl+X`

### 8.2 Ativar site
```bash
sudo ln -s /etc/nginx/sites-available/jadlog /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## 🔒 Passo 9: Configurar SSL (HTTPS)

### 9.1 Instalar Certbot
```bash
sudo apt install certbot python3-certbot-nginx -y
```

### 9.2 Gerar certificado SSL
```bash
sudo certbot --nginx -d seudominio.com -d www.seudominio.com
```

Responda:
- Email: `seu@email.com`
- Termos: `Y`
- Newsletter: `N`
- Redirect HTTP → HTTPS: `2` (Sim)

### 9.3 Renovação automática
Certbot renova automaticamente! Testar:
```bash
sudo certbot renew --dry-run
```

---

## 🔥 Passo 10: Configurar Firewall

### 10.1 Configurar UFW
```bash
# Permitir SSH
sudo ufw allow OpenSSH

# Permitir HTTP e HTTPS
sudo ufw allow 'Nginx Full'

# Ativar firewall
sudo ufw enable

# Verificar status
sudo ufw status
```

Deve mostrar:
```
Status: active
To                         Action      From
--                         ------      ----
OpenSSH                    ALLOW       Anywhere
Nginx Full                 ALLOW       Anywhere
```

---

## 🌍 Passo 11: Configurar DNS do Domínio

No seu provedor de domínio (Registro.br, GoDaddy, etc):

### 11.1 Adicionar registros DNS

**Registro A:**
```
Type: A
Name: @ (ou deixe em branco)
Value: SEU_IP_DO_DROPLET
TTL: 3600
```

**Registro A (www):**
```
Type: A
Name: www
Value: SEU_IP_DO_DROPLET
TTL: 3600
```

### 11.2 Aguardar propagação
Pode levar de 10 minutos a 24 horas.

Verificar:
```bash
dig seudominio.com
```

---

## ✅ Passo 12: Testar Deploy

### 12.1 Acessar site
Abra o navegador: `https://seudominio.com`

### 12.2 Verificar funcionalidades
- [ ] Página inicial carrega
- [ ] Consulta de CPF funciona
- [ ] SSL ativo (cadeado verde)
- [ ] Logs do PM2 sem erros

### 12.3 Verificar cron job
```bash
pm2 logs jadlog-app | grep "Cron job"
```

Deve aparecer: `⏰ Cron job de emails diários configurado`

### 12.4 Testar email manual
```bash
curl https://seudominio.com/api/v1/a681330106f7d54af7effd684fb63b9484858acc/test-daily-emails
```

---

## 🔄 Passo 13: Deploys Futuros (Atualizar código)

### 13.1 Criar script de deploy
```bash
nano /var/www/jadlog/deploy.sh
```

Cole:
```bash
#!/bin/bash
echo "🔄 Iniciando deploy..."

cd /var/www/jadlog

# Pull do GitHub
git pull origin main

# Instalar dependências
npm install

# Build frontend
npm run build

# Restart PM2
pm2 restart jadlog-app

echo "✅ Deploy concluído!"
pm2 status
```

Salvar e dar permissão:
```bash
chmod +x /var/www/jadlog/deploy.sh
```

### 13.2 Para fazer deploy
```bash
cd /var/www/jadlog
./deploy.sh
```

---

## 📊 Passo 14: Monitoramento

### 14.1 Ver logs em tempo real
```bash
# Logs da aplicação
pm2 logs jadlog-app

# Logs do Nginx
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### 14.2 Status do sistema
```bash
# Status PM2
pm2 status

# Uso de recursos
pm2 monit

# Nginx
sudo systemctl status nginx

# PostgreSQL
sudo systemctl status postgresql
```

---

## 🆘 Troubleshooting

### App não inicia
```bash
pm2 logs jadlog-app --lines 50
```

Causas comuns:
- `.env` com valores errados
- Porta 5000 já em uso
- Banco não conecta

### Nginx retorna 502 Bad Gateway
```bash
# Verificar se app está rodando
pm2 status

# Restart app
pm2 restart jadlog-app

# Verificar logs Nginx
sudo tail -f /var/log/nginx/error.log
```

### Banco não conecta
```bash
# Verificar se PostgreSQL está rodando
sudo systemctl status postgresql

# Restart PostgreSQL
sudo systemctl restart postgresql

# Testar conexão
psql -U jadlog_user -d jadlog_db -h localhost
```

### SSL não funciona
```bash
# Renovar certificado
sudo certbot renew

# Verificar configuração Nginx
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

### Cron job não roda
```bash
# Verificar timezone
timedatectl

# Setar timezone Brasil
sudo timedatectl set-timezone America/Sao_Paulo

# Restart app
pm2 restart jadlog-app
```

---

## 🔧 Comandos Úteis

### PM2
```bash
pm2 start index.js --name jadlog-app  # Iniciar
pm2 stop jadlog-app                    # Parar
pm2 restart jadlog-app                 # Reiniciar
pm2 delete jadlog-app                  # Remover
pm2 logs jadlog-app                    # Ver logs
pm2 monit                              # Monitor recursos
```

### Nginx
```bash
sudo systemctl start nginx      # Iniciar
sudo systemctl stop nginx       # Parar
sudo systemctl reload nginx     # Recarregar config
sudo nginx -t                   # Testar config
```

### PostgreSQL
```bash
sudo systemctl start postgresql     # Iniciar
sudo systemctl stop postgresql      # Parar
sudo -u postgres psql              # Entrar no console
```

---

## 💡 Otimizações Opcionais

### 1. Backup automático do banco
```bash
# Criar script de backup
nano /root/backup-db.sh
```

Cole:
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump -U jadlog_user jadlog_db > /root/backups/db_$DATE.sql
# Manter só últimos 7 dias
find /root/backups/ -name "db_*.sql" -mtime +7 -delete
```

Agendar (crontab):
```bash
crontab -e
```

Adicione:
```
0 2 * * * /root/backup-db.sh
```

### 2. Aumentar workers PM2
Para mais performance:
```bash
pm2 delete jadlog-app
pm2 start index.js --name jadlog-app -i 2
```

### 3. Configurar swap (se Droplet 1GB)
```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

---

## 📋 Checklist Final

Deploy completo:

- [ ] Droplet criado e acessível
- [ ] Node.js 20 instalado
- [ ] PostgreSQL configurado
- [ ] Código clonado do GitHub
- [ ] Dependências instaladas
- [ ] Frontend buildado
- [ ] .env configurado
- [ ] Banco migrado (db:push)
- [ ] PM2 rodando app
- [ ] Nginx configurado
- [ ] SSL ativo (HTTPS)
- [ ] Firewall configurado
- [ ] DNS apontando para Droplet
- [ ] Site acessível
- [ ] Cron job funcionando
- [ ] Emails sendo enviados

---

## 🎉 Pronto!

Seu sistema JADLOG está rodando em produção!

**Próximos passos:**
1. Configure alertas de uptime (UptimeRobot)
2. Monitore logs diariamente
3. Faça backup do banco regularmente
4. Mantenha sistema atualizado

**Custos:**
- $12/mês com $200 de crédito = **16+ meses grátis**
- Depois dos créditos: só $12/mês

**Suporte:**
- DigitalOcean Docs: https://docs.digitalocean.com
- Community: https://www.digitalocean.com/community

---

**Boa sorte com seu projeto! 🚀💪**
