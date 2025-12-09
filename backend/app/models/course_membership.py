"""Modelo de dominio para membresía de curso.

Author: @Cruz1122
Version: 0.1.0
"""
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Literal
from bson import ObjectId


@dataclass
class CourseMembership:
    """Modelo de dominio para membresía de un usuario en un curso."""

    id: str
    user_id: str
    course_id: str
    role: Literal["user", "moderator", "admin"]
    status: Literal["active", "inactive"] = "active"
    created_at: datetime | None = None
    updated_at: datetime | None = None

    @classmethod
    def from_dict(cls, data: dict) -> "CourseMembership":
        """Crea un CourseMembership desde un diccionario de MongoDB."""
        return cls(
            id=str(data["_id"]),
            user_id=data["user_id"],
            course_id=data["course_id"],
            role=data["role"],
            status=data.get("status", "active"),
            created_at=data.get("created_at"),
            updated_at=data.get("updated_at"),
        )

    def to_dict(self, include_id: bool = True) -> dict:
        """Convierte el CourseMembership a un diccionario para MongoDB."""
        data = {
            "user_id": self.user_id,
            "course_id": self.course_id,
            "role": self.role,
            "status": self.status,
        }
        if self.created_at:
            data["created_at"] = self.created_at
        if self.updated_at:
            data["updated_at"] = self.updated_at
        if include_id:
            data["_id"] = ObjectId(self.id)
        return data

