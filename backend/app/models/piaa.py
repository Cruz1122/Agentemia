"""Modelo de dominio para PIAA (Plan Integral de Actividades Académicas).

Author: @Cruz1122
Version: 0.1.0
"""
from datetime import datetime, timezone
from typing import List
from bson import ObjectId
from pydantic import BaseModel, Field


class TopicDoc(BaseModel):
    """Modelo de dominio para un tema de un PIAA."""
    topic_id: str
    name: str

    @classmethod
    def from_dict(cls, data: dict) -> "TopicDoc":
        """Crea un TopicDoc desde un diccionario."""
        return cls.model_validate(data)

    def to_dict(self) -> dict:
        """Convierte el TopicDoc a un diccionario."""
        return self.model_dump()


class UnitDoc(BaseModel):
    """Modelo de dominio para una unidad de un PIAA."""
    unit_id: str
    name: str
    weeks: List[int] | None = None
    topics: List[TopicDoc] = Field(default_factory=list)

    @classmethod
    def from_dict(cls, data: dict) -> "UnitDoc":
        """Crea un UnitDoc desde un diccionario."""
        return cls.model_validate(data)

    def to_dict(self) -> dict:
        """Convierte el UnitDoc a un diccionario."""
        return self.model_dump(exclude_none=True)


class PIAAParsedPayload(BaseModel):
    """Modelo de dominio para un PIAA parseado."""
    id: str | None = None
    course_id: str
    material_id: str
    version: int
    raw_text: str
    units: List[UnitDoc] = Field(default_factory=list)
    extracted_at: datetime | None = None

    @classmethod
    def from_dict(cls, data: dict) -> "PIAAParsedPayload":
        """Crea un PIAAParsedPayload desde un diccionario de MongoDB.

        Args:
            data: Diccionario con los datos del PIAA.

        Returns:
            Instancia de PIAAParsedPayload.
        """
        # Convertir _id a id para Pydantic
        mongo_data = data.copy()
        if "_id" in mongo_data:
            mongo_data["id"] = str(mongo_data.pop("_id"))
        return cls.model_validate(mongo_data)

    def to_dict(self, include_id: bool = True) -> dict:
        """Convierte el PIAAParsedPayload a un diccionario para MongoDB.

        Args:
            include_id: Si es True, incluye el campo _id.

        Returns:
            Diccionario con los datos del PIAA.
        """
        data = self.model_dump(exclude={"id"}, exclude_none=True)
        if include_id and self.id:
            data["_id"] = ObjectId(self.id)
        return data

    @classmethod
    def create_new(
        cls,
        course_id: str,
        material_id: str,
        version: int,
        raw_text: str,
        units: List[UnitDoc] | None = None,
    ) -> "PIAAParsedPayload":
        """Crea una nueva instancia de PIAAParsedPayload con valores por defecto.

        Args:
            course_id: ID del curso.
            material_id: ID del material.
            version: Versión del PIAA.
            raw_text: Texto crudo del PIAA.
            units: Lista de unidades opcionales.

        Returns:
            Nueva instancia de PIAAParsedPayload.
        """
        now = datetime.now(timezone.utc)
        return cls(
            id=None,  # Se asignará al crear en el repositorio
            course_id=course_id,
            material_id=material_id,
            version=version,
            raw_text=raw_text,
            units=units or [],
            extracted_at=now,
        )
