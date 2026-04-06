# =============================================================================
# Stage 1: BASE - Imagen base con runtime y pnpm
# =============================================================================
FROM node:22-slim AS base

# Instalar dependencias necesarias para Dev Containers
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    git \
    && rm -rf /var/lib/apt/lists/*

# Habilitar corepack para usar pnpm sin instalación global
RUN corepack enable

# Establecer directorio de trabajo
WORKDIR /app

# Crear usuario 'node' si no existe
RUN useradd -m -s /bin/bash node || true

# =============================================================================
# Stage 2: DEV - Imagen de desarrollo 
# =============================================================================
FROM base AS dev

# Crear directorio para vscode-server
RUN mkdir -p /vscode

# Copiar package.json
COPY package.json ./

# Instalar dependencias (si las hay)
RUN pnpm install || true

# Copiar código fuente si existe
COPY . .

# Exponer puertos: app (3000) y debug (9229)
EXPOSE 3000 9229

# Configuración especial para debugging remoto
ENV NODE_OPTIONS="--inspect=0.0.0.0:9229"

# Health check para desarrollo
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
    CMD node /app/healthcheck.js || true

# Mantener el contenedor vivo
CMD ["tail", "-f", "/dev/null"]
