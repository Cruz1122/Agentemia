"""Dependencias de seguridad para endpoints de cursos.

Author: @Cruz1122
Version: 0.1.0
"""
from typing import Annotated
from fastapi import Depends, HTTPException, status
from app.api.auth.deps import get_current_user
from app.models.user import User
from app.models.course_membership import CourseMembership
from app.repositories.course_membership_repository import get_by_user_and_course


def get_course_membership(
    course_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
) -> CourseMembership:
    """Obtiene la membresía de un usuario en un curso.

    Args:
        course_id: ID del curso.
        current_user: Usuario actual.

    Returns:
        Membresía del usuario en el curso.

    Raises:
        HTTPException: Si no existe la membresía o no está activa.
    """
    membership = get_by_user_and_course(current_user.id, course_id)
    if not membership:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes acceso a este curso",
        )

    if membership.status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Tu membresía en este curso no está activa",
        )

    return membership


def require_course_role(
    required_roles: set[str],
    course_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
) -> CourseMembership:
    """Dependencia que requiere un rol específico en un curso.

    Args:
        required_roles: Conjunto de roles requeridos.
        course_id: ID del curso.
        current_user: Usuario actual.

    Returns:
        Membresía del usuario con el rol requerido.

    Raises:
        HTTPException: Si no tiene el rol requerido.
    """
    membership = get_course_membership(course_id, current_user)

    if membership.role not in required_roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes el rol requerido para esta acción",
        )

    return membership

