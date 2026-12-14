FROM node:24-slim AS base
WORKDIR /app
# Prisma needs OpenSSL to run the migrations
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*

# Compiles the project, using the development dependencies
FROM base AS build
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build

# Installs only what the API needs to run
FROM base AS dependencies
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Final image
FROM base
ENV NODE_ENV=production
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json prisma7.config.ts ./
COPY prisma ./prisma
USER node
EXPOSE 3000
# Applies pending migrations, then starts the API
CMD ["sh", "-c", "npx prisma migrate deploy && exec node dist/main.js"]
