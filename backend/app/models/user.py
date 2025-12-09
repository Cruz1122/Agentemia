"""Modelo de dominio para Usuario.

Author: @Cruz1122
Version: 0.1.0
"""
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Literal
from bson import ObjectId


@dataclass
class User:
    """Modelo de dominio para Usuario."""

    id: str
    email: str
    password_hash: str
    name: str
    profile_type: Literal["student", "teacher"]
    global_role: Literal["user", "admin", "superadmin"]
    is_active: bool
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
        return cls(
            id=str(data["_id"]),
            email=data["email"],
            password_hash=data["password_hash"],
            name=data["name"],
            profile_type=data["profile_type"],
            global_role=data["global_role"],
            is_active=data["is_active"],
            created_at=data["created_at"],
            updated_at=data["updated_at"],
        )

    def to_dict(self, include_id: bool = True) -> dict:
        """Convierte el User a un diccionario para MongoDB.

        Args:
            include_id: Si es True, incluye el campo _id.

        Returns:
            Diccionario con los datos del usuario.
        """
        data = {
            "email": self.email,
            "password_hash": self.password_hash,
            "name": self.name,
            "profile_type": self.profile_type,
            "global_role": self.global_role,
            "is_active": self.is_active,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
        }
        if include_id:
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
    ) -> "User":
        """Crea una nueva instancia de User con valores por defecto.

        Args:
            email: Email del usuario.
            password_hash: Hash de la contraseña.
            name: Nombre del usuario.
            profile_type: Tipo de perfil (student o teacher).
            global_role: Rol global del usuario.

        Returns:
            Nueva instancia de User.
        """
        now = datetime.now(timezone.utc)
        return cls(
            id="",  # Se asignará al crear en el repositorio
            email=email,
            password_hash=password_hash,
            name=name,
            profile_type=profile_type,
            global_role=global_role,
            is_active=True,
            created_at=now,
            updated_at=now,
        )

