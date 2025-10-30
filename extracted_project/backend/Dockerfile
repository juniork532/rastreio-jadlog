# Etapa 1: build
FROM node:18 AS builder

WORKDIR /app

# Copia os arquivos necessários
COPY package.json package-lock.json* ./
RUN npm install

# Copia o restante dos arquivos da aplicação
COPY . .

# Gera o cliente Prisma
RUN npx prisma generate

# Etapa 2: execução
FROM node:18

WORKDIR /app

# Copia apenas o que precisa da etapa anterior
COPY --from=builder /app ./

# Expõe a porta usada pela aplicação (ajuste se necessário)
EXPOSE 3000

# Comando para iniciar a aplicação
CMD ["npm", "start"]
