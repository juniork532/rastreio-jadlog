#!/bin/bash

echo "Iniciando backend na porta 3001..."
node index.js &

echo "Aguardando backend iniciar..."
sleep 3

echo "Iniciando frontend na porta 5000..."
cd front && npm run dev
