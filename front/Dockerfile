# Etapa 1: Build com Vite
FROM node:18 AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY .env .env
COPY . .

RUN echo $VITE_API_URL && echo $VITE_CHECKOUT_URL
RUN npm run build

# Etapa 2: Servir com NGINX
FROM nginx:alpine

# Copia arquivos gerados pelo build para o nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Substitui a config padrão do nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
