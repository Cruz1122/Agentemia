"""Modelo de dominio para membresía de curso.

Author: @Cruz1122
Version: 0.1.0
"""
from datetime import datetime, timezone
from typing import Literal
from bson import ObjectId
from pydantic import BaseModel


class CourseMembership(BaseModel):
    """Modelo de dominio para membresía de un usuario en un curso."""

    id: str | None = None
    user_id: str
    course_id: str
    role: Literal["user", "moderator", "admin"]
    status: Literal["active", "inactive"] = "active"
    created_at: datetime | None = None
    updated_at: datetime | None = None

    @classmethod
    def from_dict(cls, data: dict) -> "CourseMembership":
        """Crea un CourseMembership desde un diccionario de MongoDB."""
        # Convertir _id a id para Pydantic
        mongo_data = data.copy()
        if "_id" in mongo_data:
            mongo_data["id"] = str(mongo_data.pop("_id"))
        return cls.model_validate(mongo_data)

    def to_dict(self, include_id: bool = True) -> dict:
        """Convierte el CourseMembership a un diccionario para MongoDB."""
        data = self.model_dump(exclude={"id"}, exclude_none=True)
        if include_id and self.id:
            data["_id"] = ObjectId(self.id)
        return data

