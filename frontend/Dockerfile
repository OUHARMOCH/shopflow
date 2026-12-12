# Build du site (mode API réelle), puis service statique par Nginx qui relaie /api vers la Gateway
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_USE_MOCKS=false
ARG VITE_KEYCLOAK_URL=http://localhost:8180
ENV VITE_USE_MOCKS=$VITE_USE_MOCKS VITE_KEYCLOAK_URL=$VITE_KEYCLOAK_URL
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
