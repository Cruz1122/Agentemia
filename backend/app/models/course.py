"""Modelo de dominio para Course (Curso).

Author: @Cruz1122
Version: 0.1.0
"""
from datetime import datetime, timezone
from typing import Literal
from bson import ObjectId
from pydantic import BaseModel, Field


class Course(BaseModel):
    """Modelo de dominio para un curso."""

    id: str | None = None
    code: str
    name: str
    description: str = ""
    period: str
    visibility: Literal["public", "private"] = "private"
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
        # Convertir _id a id para Pydantic
        mongo_data = data.copy()
        if "_id" in mongo_data:
            mongo_data["id"] = str(mongo_data.pop("_id"))
        return cls.model_validate(mongo_data)

    def to_dict(self, include_id: bool = True) -> dict:
        """Convierte el Course a un diccionario para MongoDB.

        Args:
            include_id: Si es True, incluye el campo _id.

        Returns:
            Diccionario con los datos del curso.
        """
        data = self.model_dump(exclude={"id"}, exclude_none=True)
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
            id=None,  # Se asignará al crear en el repositorio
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

