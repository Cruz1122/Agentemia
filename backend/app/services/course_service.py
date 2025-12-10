"""Servicio de lógica de negocio para cursos.

Author: @Cruz1122
Version: 0.1.0
"""
from datetime import datetime, timezone
from app.models.course import Course
from app.models.course_membership import CourseMembership
from app.repositories import course_repository, course_membership_repository
from app.api.courses.schemas import CourseCreateRequest, CourseWithMembershipResponse
from app.utils.invitation_code import generate_invitation_code


def create_course(user_id: str, data: CourseCreateRequest) -> Course:
    """Crea un nuevo curso y asigna al creador como admin.

    Args:
        user_id: ID del usuario creador.
        data: Datos del curso a crear.

    Returns:
        Course creado.
    """
    # Generar código de invitación automáticamente si no se proporciona
    invitation_code = data.invitation_code
    if not invitation_code:
        invitation_code = generate_invitation_code()
    
    # Crear el curso
    course = Course.create_new(
        code=data.code,
        name=data.name,
        description=data.description,
        period=data.period,
        created_by=user_id,
        visibility=data.visibility,
        invitation_code=invitation_code,
        color=data.color,
        icon=data.icon,
    )
    
    # Guardar en la base de datos
    course = course_repository.create(course)
    
    # Crear membresía automática como admin
    now = datetime.now(timezone.utc)
    membership = CourseMembership(
        id="",
        user_id=user_id,
        course_id=course.id,
        role="admin",
        status="active",
        created_at=now,
        updated_at=now,
    )
    course_membership_repository.create(membership)
    
    return course


def get_course_by_id(course_id: str) -> Course | None:
    """Obtiene un curso por su ID.

    Args:
        course_id: ID del curso.

    Returns:
        Course encontrado o None si no existe.
    """
    return course_repository.get_by_id(course_id)


def get_user_courses(user_id: str) -> list[CourseWithMembershipResponse]:
    """Obtiene todos los cursos del usuario con sus membresías.

    Args:
        user_id: ID del usuario.

    Returns:
        Lista de cursos con datos de membresía.
    """
    from app.repositories import user_repository
    
    # Obtener las membresías del usuario
    memberships = course_membership_repository.get_by_user_id(user_id)
    
    # Filtrar solo las activas
    active_memberships = [m for m in memberships if m.status == "active"]
    
    if not active_memberships:
        return []
    
    # Obtener los cursos
    result = []
    for membership in active_memberships:
        course = course_repository.get_by_id(membership.course_id)
        if course:
            # Obtener el nombre del creador
            creator = user_repository.get_by_id(course.created_by)
            creator_name = creator.name if creator else "Desconocido"
            
            # Combinar datos de curso y membresía
            course_with_membership = CourseWithMembershipResponse(
                id=course.id,
                code=course.code,
                name=course.name,
                description=course.description,
                period=course.period,
                visibility=course.visibility,
                created_by=course.created_by,
                created_by_name=creator_name,
                invitation_code=course.invitation_code,
                invitation_token=course.invitation_token,
                color=course.color,
                icon=course.icon,
                created_at=course.created_at,
                updated_at=course.updated_at,
                role=membership.role,
                status=membership.status,
            )
            result.append(course_with_membership)
    
    return result


def update_course(course_id: str, data: CourseCreateRequest) -> Course | None:
    """Actualiza un curso existente.

    Args:
        course_id: ID del curso a actualizar.
        data: Nuevos datos del curso.

    Returns:
        Course actualizado o None si no existe.
    """
    course = course_repository.get_by_id(course_id)
    if not course:
        return None
    
    # Actualizar campos
    course.code = data.code
    course.name = data.name
    course.description = data.description
    course.period = data.period
    course.visibility = data.visibility
    course.invitation_code = data.invitation_code
    course.color = data.color
    course.icon = data.icon
    course.updated_at = datetime.now(timezone.utc)
    
    return course_repository.update(course)


def transfer_course_ownership(course_id: str, new_owner_id: str) -> Course | None:
    """Transfiere la propiedad de un curso a otro usuario.

    Args:
        course_id: ID del curso.
        new_owner_id: ID del nuevo propietario.

    Returns:
        Course actualizado o None si no existe.

    Raises:
        ValueError: Si el nuevo propietario no es miembro del curso.
    """
    course = course_repository.get_by_id(course_id)
    if not course:
        return None
    
    # Verificar que el nuevo propietario es miembro del curso
    membership = course_membership_repository.get_by_user_and_course(new_owner_id, course_id)
    if not membership or membership.status != "active":
        raise ValueError("El nuevo propietario debe ser un miembro activo del curso")
    
    # Actualizar el campo created_by
    course.created_by = new_owner_id
    course.updated_at = datetime.now(timezone.utc)
    
    return course_repository.update(course)


def find_new_owner_candidate(course_id: str, exclude_user_id: str) -> str | None:
    """Encuentra un candidato para ser el nuevo propietario del curso.
    
    Prioridad: admin > moderator > user (primer miembro encontrado de cada rol).
    
    Args:
        course_id: ID del curso.
        exclude_user_id: ID del usuario a excluir (el que está abandonando).
    
    Returns:
        ID del candidato o None si no hay otros miembros activos.
    """
    memberships = course_membership_repository.get_by_course_id(course_id)
    
    # Filtrar solo miembros activos y excluir al usuario que está abandonando
    active_memberships = [
        m for m in memberships 
        if m.status == "active" and m.user_id != exclude_user_id
    ]
    
    if not active_memberships:
        return None
    
    # Buscar por prioridad: admin > moderator > user
    for role in ["admin", "moderator", "user"]:
        for membership in active_memberships:
            if membership.role == role:
                return membership.user_id
    
    return None


def delete_course(course_id: str) -> bool:
    """Elimina un curso y todas sus membresías.

    Args:
        course_id: ID del curso a eliminar.

    Returns:
        True si se eliminó, False si no existía.
    """
    # Eliminar todas las membresías del curso
    memberships = course_membership_repository.get_by_course_id(course_id)
    for membership in memberships:
        course_membership_repository.delete(membership.id)
    
    # Eliminar el curso
    return course_repository.delete(course_id)

