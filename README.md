# Agentemia

![Node.js](https://img.shields.io/badge/Node.js-20%20LTS-green.svg)
![Python](https://img.shields.io/badge/Python-3.12-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-16.0.7-black.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.123.9-009688.svg)
![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248.svg)
![Redis](https://img.shields.io/badge/Redis-latest-DC382D.svg)
![pnpm](https://img.shields.io/badge/pnpm-9-F69220.svg)

Monorepo para la aplicación Dev Study App con backend FastAPI y frontend Next.js 16.

## Estructura del Proyecto

```
agentemia/
├── infra/              # Configuración Docker y entornos
├── backend/            # API FastAPI (Python 3.12)
├── frontend/           # Aplicación Next.js 16
└── pnpm-workspace.yaml # Configuración del workspace
```

## Requisitos Previos

- Node.js 20 LTS
- Python 3.12
- Docker y Docker Compose
- pnpm 9 (se habilita automáticamente con corepack)

## Setup Inicial

### 1. Clonar el repositorio

```bash
git clone <url> agentemia
cd agentemia
```

### 2. Configurar pnpm

```bash
corepack enable
corepack prepare pnpm@latest --activate
```

### 3. Configurar variables de entorno

```bash
cp infra/env/backend.env.example infra/env/backend.env
cp infra/env/mongo.env.example infra/env/mongo.env
```

Edita los archivos `.env` según tus necesidades.

### 4. Instalar dependencias del frontend (opcional, para desarrollo local)

```bash
cd frontend
pnpm install
cd ..
```

### 5. Instalar dependencias del backend (opcional, para desarrollo local)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # En Windows: .venv\Scripts\activate
pip install -r requirements.txt
cd ..
```

## Desarrollo con Docker

### Levantar todos los servicios

```bash
cd infra
docker compose -f docker-compose.dev.yml up --build
```

Esto levantará:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health
- **MongoDB**: localhost:27017
- **Redis**: localhost:6379

### Detener los servicios

```bash
cd infra
docker compose -f docker-compose.dev.yml down
```

## Desarrollo Local (sin Docker)

### Frontend

```bash
cd frontend
pnpm dev          # Servidor de desarrollo
pnpm build        # Build de producción
pnpm start        # Servidor de producción
pnpm lint         # Linter
```

### Backend

```bash
cd backend
source .venv/bin/activate  # En Windows: .venv\Scripts\activate

# Linting (usando Makefile)
make lint

# Tests (usando Makefile)
make test

# Coverage (usando Makefile)
make coverage

# O sin Makefile:
# ruff check app
# pytest -q
# coverage run -m pytest && coverage report

# Servidor de desarrollo
uvicorn uvicorn_app:app --reload
```

## Estructura del Backend

```
backend/
├── app/
│   ├── api/          # Routers FastAPI por dominio
│   ├── services/     # Lógica de aplicación
│   ├── agents/       # Flujos LangGraph
│   ├── repositories/ # Acceso a MongoDB
│   ├── models/       # Modelos Pydantic
│   ├── core/         # Config, logging, middleware
│   └── utils/        # Helpers genéricos
├── tests/            # Tests
└── uvicorn_app.py    # Punto de entrada
```

## Estructura del Frontend

```
frontend/
├── app/              # Rutas Next.js (App Router)
├── src/
│   ├── components/   # Componentes React
│   ├── lib/          # Utilidades
│   └── styles/       # Estilos globales
└── package.json
```

## Convenciones del Proyecto

Consulta `docs/conventions.md` para pautas sobre patrones de diseño, uso de labels (sin literales en UI), prefijo `AG` para nuevos componentes, estructura de carpetas, docstrings con autor/versión y actualización obligatoria del changelog.

## Tecnologías

### Backend
- **FastAPI** 0.123.9 - Framework web
- **Uvicorn** - Servidor ASGI
- **PyMongo** - Cliente MongoDB
- **LangChain/LangGraph** - Agentes IA
- **Pydantic** - Validación de datos
- **Redis** - Cache y colas

### Frontend
- **Next.js** 16.0.7 - Framework React
- **React** 18.2 - Biblioteca UI
- **TypeScript** 5.7.2 - Tipado estático
- **Tailwind CSS** 3.4.13 - Estilos
- **PostCSS** 8.5.6 - Procesamiento CSS

### Infraestructura
- **Docker** - Contenedores
- **MongoDB** 8 - Base de datos
- **Redis** - Cache y colas

## Versionado

Este proyecto usa [Semantic Versioning](https://semver.org/). Ver [CHANGELOG.md](CHANGELOG.md) para el historial de cambios.

## Licencia

[Especificar licencia]
