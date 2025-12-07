from fastapi import FastAPI


def create_app() -> FastAPI:
    app = FastAPI(title="Dev Study App API")

    # Aquí se montan routers por dominio
    # from app.api import auth, materias, material, plan, analisis, quizzes, dashboard
    # app.include_router(auth.router, prefix="/auth", tags=["auth"])
    # ...

    @app.get("/health")
    async def health() -> dict:
        return {"status": "ok"}

    return app

