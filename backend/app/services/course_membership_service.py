"""Servicio de lógica de negocio para membresías de curso.

Author: @Cruz1122
Version: 0.1.0
"""
from datetime import datetime, timezone
from typing import Literal
from app.models.course_membership import CourseMembership
from app.repositories import course_membership_repository


def create_membership(
    course_id: str,
    user_id: str,
    role: Literal["user", "moderator", "admin"] = "user",
) -> CourseMembership:
    """Crea una nueva membresía para un usuario en un curso.

    Args:
        course_id: ID del curso.
        user_id: ID del usuario.
        role: Rol del usuario en el curso.

    Returns:
        CourseMembership creado.
    """
    now = datetime.now(timezone.utc)
    membership = CourseMembership(
        id="",
        user_id=user_id,
        course_id=course_id,
        role=role,
        status="active",
        created_at=now,
        updated_at=now,
    )
    
    return course_membership_repository.create(membership)


def get_user_role(user_id: str, course_id: str) -> CourseMembership | None:
    """Obtiene el rol y status de un usuario en un curso.

    Args:
        user_id: ID del usuario.
        course_id: ID del curso.

    Returns:
        CourseMembership con rol y status, o None si no existe.
    """
    return course_membership_repository.get_by_user_and_course(user_id, course_id)


def update_membership_role(
    user_id: str,
    course_id: str,
    new_role: Literal["user", "moderator", "admin"],
) -> CourseMembership | None:
    """Actualiza el rol de un usuario en un curso.

    Args:
        user_id: ID del usuario.
        course_id: ID del curso.
        new_role: Nuevo rol del usuario.

    Returns:
        CourseMembership actualizado o None si no existe.
    """
    membership = course_membership_repository.get_by_user_and_course(user_id, course_id)
    if not membership:
        return None
    
    membership.role = new_role
    membership.updated_at = datetime.now(timezone.utc)
    
    return course_membership_repository.update(membership)


def update_membership_status(
    user_id: str,
    course_id: str,
    new_status: Literal["active", "inactive"],
) -> CourseMembership | None:
    """Actualiza el status de una membresía.

    Args:
        user_id: ID del usuario.
        course_id: ID del curso.
        new_status: Nuevo status de la membresía.

    Returns:
        CourseMembership actualizado o None si no existe.
    """
    membership = course_membership_repository.get_by_user_and_course(user_id, course_id)
    if not membership:
        return None
    
    membership.status = new_status
    membership.updated_at = datetime.now(timezone.utc)
    
    return course_membership_repository.update(membership)


def delete_membership(user_id: str, course_id: str) -> bool:
    """Elimina una membresía.

    Args:
        user_id: ID del usuario.
        course_id: ID del curso.

    Returns:
        True si se eliminó, False si no existía.
    """
    membership = course_membership_repository.get_by_user_and_course(user_id, course_id)
    if not membership:
        return False
    
    return course_membership_repository.delete(membership.id)


def get_course_members(course_id: str) -> list[CourseMembership]:
    """Obtiene todos los miembros de un curso.

    Args:
        course_id: ID del curso.

    Returns:
        Lista de membresías del curso.
    """
    return course_membership_repository.get_by_course_id(course_id)

