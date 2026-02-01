"""Modelo de dominio para Materials (Materiales).

Author: @Cruz1122
Version: 0.1.0
"""
from datetime import datetime, timezone
from typing import List
from bson import ObjectId
from pydantic import BaseModel, Field


class Material(BaseModel):
    """Modelo de dominio para un material de curso."""

    id: str | None = None
    course_id: str
    uploaded_by: str
    filename: str
    mime_type: str
    storage_path: str
    is_piaa: bool = False
    tags: List[str] = Field(default_factory=list)
    created_at: datetime | None = None

    @classmethod
    def from_dict(cls, data: dict) -> "Material":
        """Crea un Material desde un diccionario de MongoDB.

        Args:
            data: Diccionario con los datos del material.

        Returns:
            Instancia de Material.
        """
        # Convertir _id a id para Pydantic
        mongo_data = data.copy()
        if "_id" in mongo_data:
            mongo_data["id"] = str(mongo_data.pop("_id"))
        return cls.model_validate(mongo_data)

    def to_dict(self, include_id: bool = True) -> dict:
        """Convierte el Material a un diccionario para MongoDB.

        Args:
            include_id: Si es True, incluye el campo _id.

        Returns:
            Diccionario con los datos del material.
        """
        data = self.model_dump(exclude={"id"}, exclude_none=True)
        # Asegurar que tags siempre sea una lista
        if "tags" not in data or data["tags"] is None:
            data["tags"] = []
        if include_id and self.id:
            data["_id"] = ObjectId(self.id)
        return data

    @classmethod
    def create_new(
        cls,
        course_id: str,
        uploaded_by: str,
        filename: str,
        mime_type: str,
        storage_path: str,
        is_piaa: bool = False,
        tags: List[str] | None = None,
    ) -> "Material":
        """Crea una nueva instancia de Material con valores por defecto.

        Args:
            course_id: ID del curso al que pertenece el material.
            uploaded_by: ID del usuario que subió el material.
            filename: Nombre del archivo.
            mime_type: Tipo MIME del archivo.
            storage_path: Ruta de almacenamiento del archivo.
            is_piaa: Indica si el material es un PIAA.
            tags: Lista de etiquetas opcionales.

        Returns:
            Nueva instancia de Material.
        """
        now = datetime.now(timezone.utc)
        return cls(
            id=None,  # Se asignará al crear en el repositorio
            course_id=course_id,
            uploaded_by=uploaded_by,
            filename=filename,
            mime_type=mime_type,
            storage_path=storage_path,
            is_piaa=is_piaa,
            tags=tags or [],
            created_at=now,
        )

