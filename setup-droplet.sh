#!/bin/bash

# ==============================================
# Script de Setup Automático - DigitalOcean Droplet
# Sistema de Rastreamento JADLOG
# ==============================================

set -e  # Para execução em caso de erro

echo "🚀 Iniciando configuração do servidor..."
echo ""

# Atualizar sistema
echo "📦 Atualizando pacotes do sistema..."
sudo apt update
sudo apt upgrade -y

# Instalar dependências básicas
echo "🔧 Instalando dependências básicas..."
sudo apt install -y curl wget git build-essential

# Instalar Node.js 20
echo "📗 Instalando Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verificar versão
echo "Node.js versão:"
node --version
echo "NPM versão:"
npm --version

# Instalar PostgreSQL
echo "🐘 Instalando PostgreSQL 14..."
sudo apt install -y postgresql postgresql-contrib

# Iniciar PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

echo "PostgreSQL versão:"
psql --version

# Instalar Nginx
echo "🌐 Instalando Nginx..."
sudo apt install -y nginx

# Iniciar Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

echo "Nginx versão:"
nginx -v

# Instalar PM2 (Process Manager)
echo "⚙️  Instalando PM2..."
sudo npm install -g pm2

echo "PM2 versão:"
pm2 --version

# Instalar Certbot (SSL)
echo "🔒 Instalando Certbot para SSL..."
sudo apt install -y certbot python3-certbot-nginx

# Configurar Firewall (UFW)
echo "🔥 Configurando Firewall..."
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

# Criar diretório para projetos
echo "📁 Criando diretórios..."
sudo mkdir -p /var/www
sudo chown -R $USER:$USER /var/www

# Configurar timezone para Brasil
echo "🕐 Configurando timezone..."
sudo timedatectl set-timezone America/Sao_Paulo

# Limpar pacotes desnecessários
echo "🧹 Limpando sistema..."
sudo apt autoremove -y
sudo apt autoclean -y

echo ""
echo "✅ ========================================="
echo "✅  CONFIGURAÇÃO CONCLUÍDA COM SUCESSO!"
echo "✅ ========================================="
echo ""
echo "📋 Instalado:"
echo "   - Node.js $(node --version)"
echo "   - NPM $(npm --version)"
echo "   - PostgreSQL"
echo "   - Nginx"
echo "   - PM2"
echo "   - Certbot (SSL)"
echo ""
echo "📂 Diretório de projetos: /var/www"
echo "🕐 Timezone: America/Sao_Paulo"
echo "🔥 Firewall: Ativo"
echo ""
echo "🎯 Próximos passos:"
echo "   1. cd /var/www"
echo "   2. git clone SEU_REPOSITORIO jadlog"
echo "   3. cd jadlog"
echo "   4. Siga o guia DEPLOY_DROPLET.md"
echo ""
echo "💪 Bom deploy!"
