from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.api.auth.router import router as auth_router
from app.core.database import init_indexes


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle events de la aplicación."""
    # Startup: inicializar índices de MongoDB
    init_indexes()
    yield
    # Shutdown: limpiar recursos si es necesario


def create_app() -> FastAPI:
    app = FastAPI(title="Dev Study App API", lifespan=lifespan)

    # Routers por dominio
    app.include_router(auth_router, prefix="/auth", tags=["auth"])

    @app.get("/health")
    async def health() -> dict:
        return {"status": "ok"}

    return app

