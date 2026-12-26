# Base común
FROM node:22-bookworm-slim AS base
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*

# Compilación
FROM base AS build
COPY package*.json ./
RUN npm ci
COPY . .
# URL ficticia: generate la exige, pero no se conecta a nada
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build npx prisma generate
RUN npm run build

# Migraciones (se ejecuta una vez y termina)
FROM build AS migrate
CMD ["npx", "prisma", "migrate", "deploy"]

# Imagen final de la API
FROM base AS runtime
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
RUN mkdir -p storage && chown node:node storage
USER node
EXPOSE 3000
CMD ["node", "dist/main"]