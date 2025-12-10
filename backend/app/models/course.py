"""Modelo de dominio para Course (Curso).

Author: @Cruz1122
Version: 0.1.0
"""
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Literal
from bson import ObjectId


@dataclass
class Course:
    """Modelo de dominio para un curso."""

    id: str
    code: str
    name: str
    description: str
    period: str
    visibility: Literal["public", "private"]
    created_by: str
    objectives: str | None = None
    invitation_code: str | None = None
    invitation_token: str | None = None
    color: str | None = None
    icon: str | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None

    @classmethod
    def from_dict(cls, data: dict) -> "Course":
        """Crea un Course desde un diccionario de MongoDB.

        Args:
            data: Diccionario con los datos del curso.

        Returns:
            Instancia de Course.
        """
        return cls(
            id=str(data["_id"]),
            code=data["code"],
            name=data["name"],
            description=data.get("description", ""),
            period=data["period"],
            visibility=data.get("visibility", "private"),
            created_by=data["created_by"],
            objectives=data.get("objectives"),
            invitation_code=data.get("invitation_code"),
            invitation_token=data.get("invitation_token"),
            color=data.get("color"),
            icon=data.get("icon"),
            created_at=data.get("created_at"),
            updated_at=data.get("updated_at"),
        )

    def to_dict(self, include_id: bool = True) -> dict:
        """Convierte el Course a un diccionario para MongoDB.

        Args:
            include_id: Si es True, incluye el campo _id.

        Returns:
            Diccionario con los datos del curso.
        """
        data = {
            "code": self.code,
            "name": self.name,
            "description": self.description,
            "period": self.period,
            "visibility": self.visibility,
            "created_by": self.created_by,
        }
        if self.objectives is not None:
            data["objectives"] = self.objectives
        if self.invitation_code is not None:
            data["invitation_code"] = self.invitation_code
        if self.invitation_token is not None:
            data["invitation_token"] = self.invitation_token
        if self.color is not None:
            data["color"] = self.color
        if self.icon is not None:
            data["icon"] = self.icon
        if self.created_at:
            data["created_at"] = self.created_at
        if self.updated_at:
            data["updated_at"] = self.updated_at
        if include_id and self.id:
            data["_id"] = ObjectId(self.id)
        return data

    @classmethod
    def create_new(
        cls,
        code: str,
        name: str,
        description: str,
        period: str,
        created_by: str,
        visibility: Literal["public", "private"] = "private",
        objectives: str | None = None,
        invitation_code: str | None = None,
        invitation_token: str | None = None,
        color: str | None = None,
        icon: str | None = None,
    ) -> "Course":
        """Crea una nueva instancia de Course con valores por defecto.

        Args:
            code: Código del curso.
            name: Nombre del curso.
            description: Descripción del curso.
            period: Período académico.
            created_by: ID del usuario creador.
            visibility: Visibilidad del curso (public/private).
            objectives: Objetivos del curso opcionales.
            invitation_code: Código de invitación opcional.
            color: Color opcional para el curso.
            icon: Icono opcional para el curso.

        Returns:
            Nueva instancia de Course.
        """
        now = datetime.now(timezone.utc)
        return cls(
            id="",  # Se asignará al crear en el repositorio
            code=code,
            name=name,
            description=description,
            period=period,
            visibility=visibility,
            created_by=created_by,
            objectives=objectives,
            invitation_code=invitation_code,
            invitation_token=invitation_token,
            color=color,
            icon=icon,
            created_at=now,
            updated_at=now,
        )

