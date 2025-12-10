"""Servicio de lógica de negocio para membresías de curso.

Author: @Cruz1122
Version: 0.1.0
"""
from datetime import datetime, timezone
from typing import Literal
from app.models.course_membership import CourseMembership
from app.models.user import User
from app.repositories import course_membership_repository, course_repository, user_repository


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


def get_member_counts_by_role(course_id: str) -> dict[str, int]:
    """Obtiene el conteo de miembros activos por rol en un curso.

    Args:
        course_id: ID del curso.

    Returns:
        Diccionario con conteo de miembros por rol: {"admin": 1, "moderator": 2, "user": 10}
    """
    members = get_course_members(course_id)
    # Filtrar solo miembros activos
    active_members = [m for m in members if m.status == "active"]
    
    counts = {"admin": 0, "moderator": 0, "user": 0}
    for member in active_members:
        if member.role in counts:
            counts[member.role] += 1
    
    return counts


def join_course_by_code(user_id: str, code: str) -> CourseMembership:
    """Permite a un usuario unirse a un curso usando su código de invitación.

    Args:
        user_id: ID del usuario que se quiere unir.
        code: Código de invitación (formato XXXX-XXXX).

    Returns:
        CourseMembership creado o existente.

    Raises:
        ValueError: Si el curso no existe.
        PermissionError: Si el usuario está vetado (membresía inactive) o si el curso es privado.
    """
    # Buscar el curso por código de invitación
    course = course_repository.get_by_invitation_code(code)
    if not course:
        raise ValueError(f"No se encontró un curso con el código de invitación {code}")
    
    # Verificar que el curso sea público
    if course.visibility != "public":
        raise PermissionError("Los cursos privados no permiten unirse por código. Usa el enlace de invitación.")
    
    # Verificar si ya existe membresía
    existing_membership = course_membership_repository.get_by_user_and_course(
        user_id, course.id
    )
    
    if existing_membership:
        # Si ya existe y está activa, lanzar error indicando que ya es miembro
        if existing_membership.status == "active":
            raise ValueError(f"Ya perteneces al curso {course.name}")
        # Si está inactive, el usuario está vetado
        else:
            raise PermissionError("No puedes unirte a este curso. Has sido vetado.")
    
    # Si no existe membresía, crear una nueva
    now = datetime.now(timezone.utc)
    membership = CourseMembership(
        id="",
        user_id=user_id,
        course_id=course.id,
        role="user",
        status="active",
        created_at=now,
        updated_at=now,
    )
    
    return course_membership_repository.create(membership)


def mask_email_for_privacy(email: str) -> str:
    """Enmascara un email para privacidad.
    
    Args:
        email: Email a enmascarar.
    
    Returns:
        Email enmascarado (ej: j***@example.com).
    """
    if not email or "@" not in email:
        return email
    
    parts = email.split("@")
    if len(parts) != 2:
        return email
    
    local_part = parts[0]
    domain = parts[1]
    
    # Si el local_part tiene 1 carácter, mostrar solo el primero
    if len(local_part) <= 1:
        masked_local = local_part[0] if local_part else "*"
    else:
        # Mostrar primer carácter y enmascarar el resto
        masked_local = f"{local_part[0]}{'*' * (len(local_part) - 1)}"
    
    return f"{masked_local}@{domain}"


def get_course_members_with_user_data(course_id: str) -> list[tuple[CourseMembership, User | None]]:
    """Obtiene todos los miembros de un curso con sus datos de usuario.
    
    Args:
        course_id: ID del curso.
    
    Returns:
        Lista de tuplas (CourseMembership, User | None) para cada miembro.
        Si el usuario no existe, User será None.
    """
    memberships = get_course_members(course_id)
    result = []
    
    for membership in memberships:
        user = user_repository.get_by_id(membership.user_id)
        result.append((membership, user))
    
    return result

