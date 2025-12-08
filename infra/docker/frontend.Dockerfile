# syntax=docker/dockerfile:1.7
FROM node:20-bullseye

# Usar corepack para pnpm (respeta packageManager del repo)
ENV PNPM_HOME=/usr/local/share/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable && corepack prepare pnpm@9.0.0 --activate

# Variables útiles
ENV NEXT_TELEMETRY_DISABLED=1
ENV CI=false

# Directorio de trabajo del monorepo dentro del contenedor
WORKDIR /app

# Copiamos SOLO lo necesario para resolver dependencias y aprovechar cache
# (archivos raíz del monorepo)
COPY package.json pnpm-workspace.yaml .editorconfig ./
COPY pnpm-lock.yaml* ./

# Manifest del paquete frontend
COPY frontend/package.json frontend/

# Instalar dependencias del frontend
WORKDIR /app/frontend
RUN pnpm install --frozen-lockfile

# Copiar el código fuente del paquete frontend
COPY frontend/ frontend/

# Exponer puerto dev de Next
EXPOSE 3000

# Comando por defecto: Next en modo dev, escuchando en 0.0.0.0
CMD ["pnpm", "dev:docker", "--port", "3000", "--hostname", "0.0.0.0"]
