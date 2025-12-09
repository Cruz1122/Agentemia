"""Repositorio para acceso a datos de membresías de curso.

Author: @Cruz1122
Version: 0.1.0
"""
from bson import ObjectId
from app.core.database import get_collection
from app.models.course_membership import CourseMembership


def create(membership: CourseMembership) -> CourseMembership:
    """Crea una nueva membresía en la base de datos.

    Args:
        membership: Instancia de CourseMembership a crear.

    Returns:
        CourseMembership creado con su ID asignado.
    """
    collection = get_collection("course_memberships")
    membership_dict = membership.to_dict(include_id=False)
    result = collection.insert_one(membership_dict)
    membership.id = str(result.inserted_id)
    return membership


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


def get_by_course_id(course_id: str) -> list[CourseMembership]:
    """Obtiene todas las membresías de un curso.

    Args:
        course_id: ID del curso.

    Returns:
        Lista de membresías del curso.
    """
    collection = get_collection("course_memberships")
    docs = collection.find({"course_id": course_id})
    return [CourseMembership.from_dict(doc) for doc in docs]


def get_by_user_id(user_id: str) -> list[CourseMembership]:
    """Obtiene todas las membresías de un usuario.

    Args:
        user_id: ID del usuario.

    Returns:
        Lista de membresías del usuario.
    """
    collection = get_collection("course_memberships")
    docs = collection.find({"user_id": user_id})
    return [CourseMembership.from_dict(doc) for doc in docs]


def update(membership: CourseMembership) -> CourseMembership:
    """Actualiza una membresía existente.

    Args:
        membership: Instancia de CourseMembership con los datos actualizados.

    Returns:
        CourseMembership actualizado.
    """
    collection = get_collection("course_memberships")
    membership_dict = membership.to_dict(include_id=False)
    collection.update_one(
        {"_id": ObjectId(membership.id)},
        {"$set": membership_dict}
    )
    return membership


def delete(membership_id: str) -> bool:
    """Elimina una membresía por su ID.

    Args:
        membership_id: ID de la membresía a eliminar.

    Returns:
        True si se eliminó, False si no existía.
    """
    collection = get_collection("course_memberships")
    result = collection.delete_one({"_id": ObjectId(membership_id)})
    return result.deleted_count > 0

