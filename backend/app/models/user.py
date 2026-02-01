"""Modelo de dominio para Usuario.

Author: @Cruz1122
Version: 0.1.0
"""
from datetime import datetime, timezone
from typing import Literal, Optional
from bson import ObjectId
from pydantic import BaseModel


class User(BaseModel):
    """Modelo de dominio para Usuario."""

    id: str | None = None
    email: str
    password_hash: str
    name: str
    profile_type: Literal["student", "teacher"]
    global_role: Literal["user", "admin", "superadmin"]
    is_active: bool
    theme: Optional[Literal["dark", "light"]] = None
    accent_color: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    @classmethod
    def from_dict(cls, data: dict) -> "User":
        """Crea un User desde un diccionario de MongoDB.

        Args:
            data: Diccionario con los datos del usuario.

        Returns:
            Instancia de User.
        """
        # Convertir _id a id para Pydantic
        mongo_data = data.copy()
        if "_id" in mongo_data:
            mongo_data["id"] = str(mongo_data.pop("_id"))
        return cls.model_validate(mongo_data)

    def to_dict(self, include_id: bool = True) -> dict:
        """Convierte el User a un diccionario para MongoDB.

        Args:
            include_id: Si es True, incluye el campo _id.

        Returns:
            Diccionario con los datos del usuario.
        """
        data = self.model_dump(exclude={"id"}, exclude_none=False)
        if include_id and self.id:
            data["_id"] = ObjectId(self.id)
        return data

    @classmethod
    def create_new(
        cls,
        email: str,
        password_hash: str,
        name: str,
        profile_type: Literal["student", "teacher"] = "student",
        global_role: Literal["user", "admin", "superadmin"] = "user",
        theme: Optional[Literal["dark", "light"]] = "dark",
        accent_color: Optional[str] = "#7c3bed",
    ) -> "User":
        """Crea una nueva instancia de User con valores por defecto.

        Args:
            email: Email del usuario.
            password_hash: Hash de la contraseña.
            name: Nombre del usuario.
            profile_type: Tipo de perfil (student o teacher).
            global_role: Rol global del usuario.
            theme: Tema preferido (dark o light).
            accent_color: Color secundario en formato HEX.

        Returns:
            Nueva instancia de User.
        """
        now = datetime.now(timezone.utc)
        return cls(
            id=None,  # Se asignará al crear en el repositorio
            email=email,
            password_hash=password_hash,
            name=name,
            profile_type=profile_type,
            global_role=global_role,
            is_active=True,
            theme=theme,
            accent_color=accent_color,
            created_at=now,
            updated_at=now,
        )

