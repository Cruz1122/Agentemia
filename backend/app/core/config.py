"""Configuración de la aplicación usando pydantic-settings.

Author: @Cruz1122
Version: 0.1.0
"""
import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Literal


class Settings(BaseSettings):
    """Configuración de la aplicación desde variables de entorno."""

    # MongoDB
    MONGO_URI: str
    MONGO_DB_NAME: str

    # Redis
    REDIS_URL: str

    # Entorno
    BACKEND_ENV: Literal["development", "production", "test"]

    # JWT
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int

    # Cookies
    AUTH_COOKIE_NAME: str
    AUTH_COOKIE_SECURE: bool
    AUTH_COOKIE_SAMESITE: Literal["lax", "strict", "none"]

    model_config = SettingsConfigDict(
        # Buscar .env en el directorio backend o en infra/env/backend.env
        env_file=[
            ".env",
            Path(__file__).parent.parent.parent.parent / "infra" / "env" / "backend.env",
        ],
        case_sensitive=False,
        extra="ignore",
    )


settings = Settings()

