"""Esquemas Pydantic para autenticación.

Author: @Cruz1122
Version: 0.1.0
"""
from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, Field, field_validator


class UserRegisterRequest(BaseModel):
    """Esquema para registro de usuario."""

    email: EmailStr
    password: str = Field(..., min_length=8, description="Contraseña con mínimo 8 caracteres")
    name: str = Field(..., min_length=1, description="Nombre del usuario")
    profile_type: Optional[Literal["student", "teacher"]] = Field(
        default="student", description="Tipo de perfil"
    )

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        """Valida que el nombre no esté vacío."""
        if not v.strip():
            raise ValueError("El nombre no puede estar vacío")
        return v.strip()


class UserLoginRequest(BaseModel):
    """Esquema para login de usuario."""

    email: EmailStr
    password: str


class UserPreferencesUpdateRequest(BaseModel):
    """Esquema para actualizar preferencias de usuario."""

    theme: Optional[Literal["dark", "light"]] = None
    accent_color: Optional[str] = None

    @field_validator("accent_color")
    @classmethod
    def validate_accent_color(cls, v: Optional[str]) -> Optional[str]:
        """Valida que el color sea un código hexadecimal válido."""
        if v is None:
            return v
        import re
        hex_pattern = re.compile(r"^#[0-9A-Fa-f]{6}$")
        if not hex_pattern.match(v):
            raise ValueError("El color debe ser un código hexadecimal válido (#RRGGBB)")
        return v


class UserResponse(BaseModel):
    """Esquema de respuesta con datos del usuario."""

    id: str
    email: str
    name: str
    profile_type: Literal["student", "teacher"]
    global_role: Literal["user", "admin", "superadmin"]
    is_active: bool
    theme: Optional[Literal["dark", "light"]] = None
    accent_color: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

