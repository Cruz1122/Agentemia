from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.auth.router import router as auth_router
from app.api.courses.router import router as courses_router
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

    # Configurar CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:3000",
            "http://localhost:3001",
            "http://127.0.0.1:3000",
            "http://127.0.0.1:3001",
        ],
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
        allow_headers=["*"],
    )

    # Routers por dominio
    app.include_router(auth_router, prefix="/auth", tags=["auth"])
    app.include_router(courses_router, prefix="/courses", tags=["courses"])

    @app.get("/health")
    async def health() -> dict:
        return {"status": "ok"}

    return app

