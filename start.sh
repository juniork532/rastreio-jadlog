#!/bin/bash

echo "🔨 Buildando frontend..."
cd front && npm run build

echo ""
echo "🚀 Iniciando servidor na porta 5000..."
cd ..
node index.js
