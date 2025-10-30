#!/bin/bash

# ==============================================
# Script de Deploy - JADLOG Tracking System
# Use este script no Droplet para atualizar o código
# ==============================================

set -e

echo "🔄 Iniciando deploy..."
echo ""

# Ir para diretório do projeto
cd /var/www/jadlog || { echo "❌ Diretório não encontrado"; exit 1; }

# Pull das últimas mudanças
echo "📥 Baixando últimas mudanças do GitHub..."
git pull origin main

# Instalar/atualizar dependências backend
echo "📦 Instalando dependências do backend..."
npm install --production

# Build do frontend
echo "🏗️  Buildando frontend..."
cd front
npm install
npm run build
cd ..

# Rodar migrations do banco (se houver)
echo "🗄️  Atualizando banco de dados..."
npm run db:push || echo "⚠️  Sem mudanças no banco"

# Reiniciar aplicação
echo "🔄 Reiniciando aplicação..."
pm2 restart jadlog-app

# Verificar status
echo ""
echo "📊 Status da aplicação:"
pm2 status

echo ""
echo "✅ Deploy concluído com sucesso!"
echo ""
echo "📋 Comandos úteis:"
echo "   pm2 logs jadlog-app    - Ver logs"
echo "   pm2 monit              - Monitorar recursos"
echo "   pm2 restart jadlog-app - Reiniciar manualmente"
echo ""
