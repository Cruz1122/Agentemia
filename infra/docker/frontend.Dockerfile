FROM node:20-bullseye

WORKDIR /app/frontend

# Habilitar pnpm vía corepack
RUN corepack enable

# Copiamos package.json + lockfile de pnpm
COPY frontend/package.json frontend/pnpm-lock.yaml* ./

# Instalamos deps
RUN pnpm install

# Código se monta por volumen en dev
CMD ["pnpm", "dev"]

