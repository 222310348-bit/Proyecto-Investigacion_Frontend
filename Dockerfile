# Imagen web del Portal de Investigación ITSL: compila el frontend y lo sirve con Nginx.
# Se construye desde el docker-compose.yml del backend (servicio nginx).

# Etapa 1: compilar con Node. No queda en la imagen final.
FROM node:20-alpine AS compilacion
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Etapa 2: solo Nginx con los archivos compilados
FROM nginx:1.27-alpine
COPY nginx/portal.conf /etc/nginx/conf.d/default.conf
COPY --from=compilacion /app/dist /usr/share/nginx/html
EXPOSE 80
