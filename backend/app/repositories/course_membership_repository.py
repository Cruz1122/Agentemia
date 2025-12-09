"""Repositorio para acceso a datos de membresías de curso.

Author: @Cruz1122
Version: 0.1.0
"""
from app.core.database import get_collection
from app.models.course_membership import CourseMembership


def get_by_user_and_course(user_id: str, course_id: str) -> CourseMembership | None:
    """Obtiene una membresía por usuario y curso.

    Args:
        user_id: ID del usuario.
        course_id: ID del curso.

    Returns:
        Membresía encontrada o None si no existe.
    """
    collection = get_collection("course_memberships")
    doc = collection.find_one({"user_id": user_id, "course_id": course_id})
    if doc:
        return CourseMembership.from_dict(doc)
    return None

