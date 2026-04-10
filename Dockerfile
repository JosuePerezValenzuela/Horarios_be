# =============================================================================
# Stage 1: BASE - Imagen base con runtime y pnpm
# =============================================================================
FROM node:22.14.0-slim AS base

# Instalar dependencias necesarias para Dev Containers
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    git \
    && rm -rf /var/lib/apt/lists/*

# Instalar pnpm versión exacta por npm
RUN npm install -g pnpm@10.33.0

# Establecer directorio de trabajo
WORKDIR /app

# Crear usuario 'node' si no existe
RUN useradd -m -s /bin/bash node || true

# =============================================================================
# Stage 2: DEPS - Dependencias de producción
# =============================================================================
FROM base AS deps

# Copiar solo archivos necesarios para instalar deps
COPY package.json pnpm-lock.yaml ./

# Instalar solo dependencias de producción
RUN pnpm install --frozen-lockfile --prod

# =============================================================================
# Stage 3: BUILD - Compilación TypeScript
# =============================================================================
FROM deps AS build

# Copiar todo el código fuente
COPY . .

# Instalar todas las dependencias (incluye dev para compilar)
RUN pnpm install --frozen-lockfile

# Compilar TypeScript
RUN npx nest build

# =============================================================================
# Stage 4: PROD - Imagen de producción optimizada (Alpine)
# =============================================================================
FROM node:22.14.0-alpine AS prod

# Instalar dependencias necesarias en Alpine y habilitar pnpm
RUN apk add --no-cache \
    nodejs \
    npm \
    && npm install -g pnpm@10.33.0

# Crear usuario no-root
RUN addgroup -g 1000 node || true \
    && adduser -D -u 1000 -G node node || true

WORKDIR /app

# Copiar node_modules de producción y código compilado
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./
COPY --from=build /app/healthcheck.js ./

# Cambiar a usuario no-root
USER node

# Exponer puerto de la aplicación
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD node /app/healthcheck.js

# Comando de inicio
CMD ["node", "dist/main.js"]

# =============================================================================
# Stage 5: DEV - Imagen de desarrollo (slim)
# =============================================================================
FROM base AS dev

# Crear directorio para vscode-server (requiere root)
RUN mkdir -p /vscode

# Copiar package.json
COPY package.json ./

# Instalar dependencias (si las hay)
RUN pnpm install || true

# Copiar código fuente si existe
COPY . .

# Cambiar propietario de TODOS los archivos a node
# IMPORTANTE: Esto asegura que archivos del COPY sean de node
RUN chown -R node:node /app

# Cambiar a usuario node
USER node

# Exponer puertos: app (3000) y debug (9229)
EXPOSE 3000 9229

# Health check para desarrollo
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD node /app/healthcheck.js || true

# Mantener el contenedor vivo
CMD ["tail", "-f", "/dev/null"]
