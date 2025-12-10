"""Router de endpoints de cursos.

Author: @Cruz1122
Version: 0.1.0
"""
from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, status
from app.api.auth.deps import get_current_user
from app.models.user import User
from app.models.course_membership import CourseMembership
from app.api.courses.schemas import (
    CourseResponse,
    CourseWithMembershipResponse,
    CourseCreateRequest,
    CourseJoinRequest,
    CourseJoinResponse,
    CourseMembershipResponse,
    CourseInvitationLinkResponse,
    CourseJoinByLinkRequest,
    CourseInvitationInfoResponse,
    CourseSummaryResponse,
    CourseMemberCounts,
    CourseMemberResponse,
    CourseMembersResponse,
    CourseProfessorResponse,
    MemberRoleUpdateRequest,
    MemberStatusUpdateRequest,
    MemberUpdateResponse,
    CourseLeaveResponse,
)
from app.api.courses.deps import require_course_role, get_course_membership
from app.services import course_service
from app.services import course_membership_service
from app.repositories import course_repository
from app.utils.invitation_token import generate_invitation_token, verify_invitation_token
from datetime import datetime, timezone

router = APIRouter()


@router.get("/me", response_model=list[CourseWithMembershipResponse])
async def get_my_courses(
    current_user: Annotated[User, Depends(get_current_user)],
) -> list[CourseWithMembershipResponse]:
    """Obtiene todos los cursos del usuario autenticado.

    Args:
        current_user: Usuario autenticado.

    Returns:
        Lista de cursos con datos de membresía del usuario.
    """
    return course_service.get_user_courses(current_user.id)


@router.get("/join/invite/{token}", response_model=CourseInvitationInfoResponse)
async def get_invitation_info(token: str) -> CourseInvitationInfoResponse:
    """Obtiene información básica de un curso desde un enlace de invitación (público).

    Args:
        token: Token de invitación.

    Returns:
        Información básica del curso.

    Raises:
        HTTPException: Si el token es inválido o el curso no existe.
    """
    # Validar token
    payload = verify_invitation_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El enlace de invitación no es válido o ha expirado",
        )
    
    course_id = payload.get("course_id")
    if not course_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El enlace de invitación no es válido",
        )
    
    # Obtener el curso
    course = course_service.get_course_by_id(course_id)
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No se encontró el curso. Puede que haya sido eliminado.",
        )
    
    # Verificar que el token coincida con el almacenado en el curso
    if course.invitation_token != token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El enlace de invitación no es válido o ha sido regenerado",
        )
    
    return CourseInvitationInfoResponse(
        name=course.name,
        description=course.description,
        period=course.period,
    )


@router.get("/{course_id}/summary", response_model=CourseSummaryResponse)
async def get_course_summary(
    course_id: str,
    membership: Annotated[CourseMembership, Depends(get_course_membership)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> CourseSummaryResponse:
    """Obtiene un resumen de un curso con información básica y rol del usuario.

    Args:
        course_id: ID del curso.
        membership: Membresía del usuario en el curso (validada por dependencia).
        current_user: Usuario autenticado.

    Returns:
        Resumen del curso con datos básicos, rol del usuario y conteo de miembros.

    Raises:
        HTTPException: Si el curso no existe o el usuario no tiene acceso.
    """
    # Obtener el curso
    course = course_service.get_course_by_id(course_id)
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Curso no encontrado",
        )
    
    # Obtener conteo de miembros por rol (opcional)
    member_counts_dict = course_membership_service.get_member_counts_by_role(course_id)
    member_counts = CourseMemberCounts(
        admin=member_counts_dict.get("admin", 0),
        moderator=member_counts_dict.get("moderator", 0),
        user=member_counts_dict.get("user", 0),
    )
    
    # Obtener profesores (miembros con rol admin o moderator y status active)
    members_data = course_membership_service.get_course_members_with_user_data(course_id)
    professors = []
    for member_membership, user in members_data:
        if (
            user
            and member_membership.status == "active"
            and member_membership.role in {"admin", "moderator"}
        ):
            professors.append(
                CourseProfessorResponse(
                    name=user.name,
                    email=user.email,
                )
            )
    
    return CourseSummaryResponse(
        name=course.name,
        description=course.description,
        period=course.period,
        visibility=course.visibility,
        user_role=membership.role,
        objectives=course.objectives,
        professors=professors,
        member_counts=member_counts,
    )


@router.get("/{course_id}", response_model=CourseResponse)
async def get_course(
    course_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
) -> CourseResponse:
    """Obtiene los detalles de un curso específico.

    Args:
        course_id: ID del curso.
        current_user: Usuario autenticado.

    Returns:
        Datos del curso.

    Raises:
        HTTPException: Si el curso no existe o el usuario no tiene acceso.
    """
    # Verificar que el usuario tenga acceso al curso
    from app.repositories import course_membership_repository
    membership = course_membership_repository.get_by_user_and_course(
        current_user.id, course_id
    )
    
    if not membership or membership.status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes acceso a este curso",
        )
    
    # Obtener el curso
    course = course_service.get_course_by_id(course_id)
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Curso no encontrado",
        )
    
    return CourseResponse(
        id=course.id,
        code=course.code,
        name=course.name,
        description=course.description,
        period=course.period,
        visibility=course.visibility,
        created_by=course.created_by,
        invitation_code=course.invitation_code,
        invitation_token=course.invitation_token,
        color=course.color,
        icon=course.icon,
        created_at=course.created_at,
        updated_at=course.updated_at,
    )


@router.post("", response_model=CourseResponse, status_code=status.HTTP_201_CREATED)
async def create_course(
    data: CourseCreateRequest,
    current_user: Annotated[User, Depends(get_current_user)],
) -> CourseResponse:
    """Crea un nuevo curso.

    Args:
        data: Datos del curso a crear.
        current_user: Usuario autenticado (será el creador).

    Returns:
        Datos del curso creado.
    """
    course = course_service.create_course(current_user.id, data)
    
    return CourseResponse(
        id=course.id,
        code=course.code,
        name=course.name,
        description=course.description,
        period=course.period,
        visibility=course.visibility,
        created_by=course.created_by,
        invitation_code=course.invitation_code,
        invitation_token=course.invitation_token,
        color=course.color,
        icon=course.icon,
        created_at=course.created_at,
        updated_at=course.updated_at,
    )


@router.put("/{course_id}", response_model=CourseResponse)
async def update_course(
    course_id: str,
    data: CourseCreateRequest,
    current_user: Annotated[User, Depends(get_current_user)],
) -> CourseResponse:
    """Actualiza un curso existente.

    Args:
        course_id: ID del curso a actualizar.
        data: Nuevos datos del curso.
        current_user: Usuario autenticado.

    Returns:
        Datos del curso actualizado.
    """
    # Solo admins o moderadores pueden editar
    require_course_role({"admin", "moderator"}, course_id, current_user)

    course = course_service.update_course(course_id, data)
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Curso no encontrado",
        )

    return CourseResponse(
        id=course.id,
        code=course.code,
        name=course.name,
        description=course.description,
        period=course.period,
        visibility=course.visibility,
        created_by=course.created_by,
        invitation_code=course.invitation_code,
        invitation_token=course.invitation_token,
        color=course.color,
        icon=course.icon,
        created_at=course.created_at,
        updated_at=course.updated_at,
    )


@router.post("/join", response_model=CourseJoinResponse, status_code=status.HTTP_200_OK)
async def join_course(
    data: CourseJoinRequest,
    current_user: Annotated[User, Depends(get_current_user)],
) -> CourseJoinResponse:
    """Permite a un usuario unirse a un curso usando su código de invitación.

    Args:
        data: Request con el código de invitación.
        current_user: Usuario autenticado.

    Returns:
        Datos del curso y membresía creada o existente.

    Raises:
        HTTPException: Si el curso no existe, el usuario está vetado o hay otro error.
    """
    # Validar que el código no esté vacío
    if not data.code or not data.code.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El código de invitación es requerido. Ingresa un código válido.",
        )
    
    try:
        # Intentar unirse al curso
        membership = course_membership_service.join_course_by_code(
            current_user.id, data.code
        )
        
        # Obtener el curso
        course = course_service.get_course_by_id(membership.course_id)
        if not course:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No se encontró el curso. Puede que haya sido eliminado.",
            )
        
        # Determinar mensaje según si es nueva membresía o ya existía
        # Verificar si la membresía fue creada recientemente (en los últimos 3 segundos)
        from datetime import datetime, timezone
        now = datetime.now(timezone.utc)
        message = "Te has unido exitosamente al curso"
        
        # Manejar el caso cuando created_at puede ser None
        if membership.created_at:
            try:
                time_since_creation = (now - membership.created_at).total_seconds()
                # Si fue creada hace más de 3 segundos, probablemente ya existía
                if time_since_creation > 3:
                    message = "Ya eres miembro de este curso"
            except (TypeError, AttributeError):
                # Si hay algún problema con la fecha, asumir que es nueva membresía
                pass
        
        # Asegurar que los campos datetime no sean None
        # Si no tienen fecha, usar la fecha actual
        course_created_at = course.created_at or now
        course_updated_at = course.updated_at or now
        
        # Asegurar que los campos datetime de la membresía tampoco sean None
        membership_created_at = membership.created_at or now
        membership_updated_at = membership.updated_at or now
        
        return CourseJoinResponse(
            course=CourseResponse(
                id=course.id,
                code=course.code,
                name=course.name,
                description=course.description,
                period=course.period,
                visibility=course.visibility,
                created_by=course.created_by,
                invitation_code=course.invitation_code,
                invitation_token=course.invitation_token,
                color=course.color,
                icon=course.icon,
                created_at=course_created_at,
                updated_at=course_updated_at,
            ),
            membership=CourseMembershipResponse(
                id=membership.id,
                user_id=membership.user_id,
                course_id=membership.course_id,
                role=membership.role,
                status=membership.status,
                created_at=membership_created_at,
                updated_at=membership_updated_at,
            ),
            message=message,
        )
    except HTTPException:
        # Re-lanzar HTTPException tal cual
        raise
    except ValueError as e:
        # Curso no encontrado, código inválido, o ya es miembro
        error_message = str(e).lower()
        
        # Curso no encontrado
        if "no encontró" in error_message or "not found" in error_message or "código de invitación" in error_message:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No se encontró un curso con ese código de invitación. Verifica que el código sea correcto.",
            )
        # Ya es miembro
        elif "ya perteneces" in error_message or "ya eres miembro" in error_message:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(e),  # Mantener el mensaje original que incluye el nombre del curso
            )
        # Código inválido o formato incorrecto
        elif "código" in error_message and ("inválido" in error_message or "formato" in error_message or "requerido" in error_message):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El código de invitación no es válido. Debe tener formato XXXX-XXXX (8 caracteres alfanuméricos).",
            )
        # Otros errores de validación
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(e) if str(e) else "El código de invitación proporcionado no es válido.",
            )
    except PermissionError as e:
        # Usuario vetado
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(e) if str(e) else "No tienes permiso para unirte a este curso.",
        )
    except Exception as e:
        # Otro error inesperado
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Ocurrió un error al procesar la solicitud. Por favor, intenta de nuevo más tarde.",
        )


@router.post("/{course_id}/invitation-link", response_model=CourseInvitationLinkResponse)
async def generate_invitation_link(
    course_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
) -> CourseInvitationLinkResponse:
    """Genera un enlace de invitación para un curso privado.

    Args:
        course_id: ID del curso.
        current_user: Usuario autenticado.

    Returns:
        Enlace de invitación generado.

    Raises:
        HTTPException: Si el curso no existe, no es privado o el usuario no tiene permisos.
    """
    # Verificar que el usuario sea admin o moderator del curso
    require_course_role({"admin", "moderator"}, course_id, current_user)
    
    # Obtener el curso
    course = course_service.get_course_by_id(course_id)
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Curso no encontrado",
        )
    
    # Verificar que el curso sea privado
    if course.visibility != "private":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Los enlaces de invitación solo están disponibles para cursos privados",
        )
    
    # Generar token de invitación
    token = generate_invitation_token(course_id)
    
    # Actualizar el curso con el token
    course.invitation_token = token
    course.updated_at = datetime.now(timezone.utc)
    course_repository.update(course)
    
    # Retornar el enlace completo
    invitation_link = f"/join/invite/{token}"
    
    return CourseInvitationLinkResponse(invitation_link=invitation_link)


@router.post("/join-by-link", response_model=CourseJoinResponse)
async def join_course_by_link(
    data: CourseJoinByLinkRequest,
    current_user: Annotated[User, Depends(get_current_user)],
) -> CourseJoinResponse:
    """Permite a un usuario unirse a un curso usando un enlace de invitación.

    Args:
        data: Request con el token de invitación.
        current_user: Usuario autenticado.

    Returns:
        Datos del curso y membresía creada o existente.

    Raises:
        HTTPException: Si el token es inválido, el curso no existe o hay otro error.
    """
    # Validar token
    payload = verify_invitation_token(data.token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El enlace de invitación no es válido o ha expirado",
        )
    
    course_id = payload.get("course_id")
    if not course_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El enlace de invitación no es válido",
        )
    
    # Obtener el curso
    course = course_service.get_course_by_id(course_id)
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No se encontró el curso. Puede que haya sido eliminado.",
        )
    
    # Verificar que el token coincida con el almacenado en el curso
    if course.invitation_token != data.token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El enlace de invitación no es válido o ha sido regenerado",
        )
    
    # Verificar si ya existe membresía
    from app.repositories import course_membership_repository
    existing_membership = course_membership_repository.get_by_user_and_course(
        current_user.id, course_id
    )
    
    if existing_membership:
        # Si ya existe y está activa, lanzar error indicando que ya es miembro
        if existing_membership.status == "active":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Ya perteneces al curso {course.name}",
            )
        # Si está inactive, el usuario está vetado
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No puedes unirte a este curso. Has sido vetado.",
            )
    
    # Crear nueva membresía
    now = datetime.now(timezone.utc)
    membership = course_membership_service.create_membership(
        course_id=course_id,
        user_id=current_user.id,
        role="user",
    )
    
    # Asegurar que los campos datetime no sean None
    course_created_at = course.created_at or now
    course_updated_at = course.updated_at or now
    membership_created_at = membership.created_at or now
    membership_updated_at = membership.updated_at or now
    
    return CourseJoinResponse(
        course=CourseResponse(
            id=course.id,
            code=course.code,
            name=course.name,
            description=course.description,
            period=course.period,
            visibility=course.visibility,
            created_by=course.created_by,
            invitation_code=course.invitation_code,
            color=course.color,
            icon=course.icon,
            created_at=course_created_at,
            updated_at=course_updated_at,
        ),
        membership=CourseMembershipResponse(
            id=membership.id,
            user_id=membership.user_id,
            course_id=membership.course_id,
            role=membership.role,
            status=membership.status,
            created_at=membership_created_at,
            updated_at=membership_updated_at,
        ),
        message="Te has unido exitosamente al curso",
    )


@router.get("/{course_id}/members", response_model=CourseMembersResponse)
async def get_course_members(
    course_id: str,
    membership: Annotated[CourseMembership, Depends(get_course_membership)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> CourseMembersResponse:
    """Obtiene la lista de miembros de un curso.
    
    Args:
        course_id: ID del curso.
        membership: Membresía del usuario en el curso (validada por dependencia).
        current_user: Usuario autenticado.
    
    Returns:
        Lista de miembros del curso con información filtrada según permisos.
    
    Raises:
        HTTPException: Si el curso no existe o el usuario no tiene acceso.
    """
    # La dependencia get_course_membership ya valida que el usuario tenga membresía activa
    
    # Obtener todos los miembros con sus datos de usuario
    members_data = course_membership_service.get_course_members_with_user_data(course_id)
    
    # Determinar si el requester puede ver emails completos
    can_see_full_emails = membership.role in {"admin", "moderator"}
    
    # Construir lista de miembros
    members = []
    for member_membership, user in members_data:
        if not user:
            # Si el usuario no existe, saltarlo
            continue
        
        # Aplicar filtro de privacidad al email
        email = user.email
        if not can_see_full_emails:
            email = course_membership_service.mask_email_for_privacy(email)
        
        # Usar created_at de la membresía como joined_at
        joined_at = member_membership.created_at
        
        members.append(
            CourseMemberResponse(
                user_id=user.id,
                name=user.name,
                email=email,
                role=member_membership.role,
                status=member_membership.status,
                joined_at=joined_at,
            )
        )
    
    return CourseMembersResponse(members=members)


@router.put("/{course_id}/members/{user_id}/role", response_model=MemberUpdateResponse)
async def update_member_role(
    course_id: str,
    user_id: str,
    data: MemberRoleUpdateRequest,
    current_user: Annotated[User, Depends(get_current_user)],
) -> MemberUpdateResponse:
    """Actualiza el rol de un miembro del curso.
    
    Args:
        course_id: ID del curso.
        user_id: ID del usuario cuyo rol se actualizará.
        data: Datos con el nuevo rol.
        current_user: Usuario autenticado.
    
    Returns:
        Respuesta con la membresía actualizada.
    
    Raises:
        HTTPException: Si no tiene permisos, el miembro no existe o se intenta modificar a sí mismo.
    """
    # Verificar permisos
    membership = require_course_role({"admin", "moderator"}, course_id, current_user)
    
    # No permitir que un usuario se modifique a sí mismo
    if current_user.id == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes modificar tu propio rol",
        )
    
    # Verificar que el miembro existe
    target_membership = course_membership_service.get_user_role(user_id, course_id)
    if not target_membership:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El miembro no existe en este curso",
        )
    
    # Validar que no se ascienda a un rol superior al del usuario actual
    role_hierarchy = {"user": 0, "moderator": 1, "admin": 2}
    current_role_level = role_hierarchy.get(membership.role, -1)
    new_role_level = role_hierarchy.get(data.role, -1)
    
    if new_role_level > current_role_level:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No puedes asignar un rol superior al tuyo",
        )
    
    # Actualizar el rol
    updated_membership = course_membership_service.update_membership_role(
        user_id, course_id, data.role
    )
    
    if not updated_membership:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al actualizar el rol del miembro",
        )
    
    # Asegurar que los campos datetime no sean None
    now = datetime.now(timezone.utc)
    membership_created_at = updated_membership.created_at or now
    membership_updated_at = updated_membership.updated_at or now
    
    return MemberUpdateResponse(
        message="Rol actualizado exitosamente",
        membership=CourseMembershipResponse(
            id=updated_membership.id,
            user_id=updated_membership.user_id,
            course_id=updated_membership.course_id,
            role=updated_membership.role,
            status=updated_membership.status,
            created_at=membership_created_at,
            updated_at=membership_updated_at,
        ),
    )


@router.put("/{course_id}/members/{user_id}/status", response_model=MemberUpdateResponse)
async def update_member_status(
    course_id: str,
    user_id: str,
    data: MemberStatusUpdateRequest,
    current_user: Annotated[User, Depends(get_current_user)],
) -> MemberUpdateResponse:
    """Actualiza el status de un miembro del curso (vetar/reactivar).
    
    Args:
        course_id: ID del curso.
        user_id: ID del usuario cuyo status se actualizará.
        data: Datos con el nuevo status.
        current_user: Usuario autenticado.
    
    Returns:
        Respuesta con la membresía actualizada.
    
    Raises:
        HTTPException: Si no tiene permisos, el miembro no existe o se intenta modificar a sí mismo.
    """
    # Verificar permisos (la función lanza excepción si no tiene permisos)
    require_course_role({"admin", "moderator"}, course_id, current_user)
    
    # No permitir que un usuario se modifique a sí mismo
    if current_user.id == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes modificar tu propio status",
        )
    
    # Verificar que el miembro existe
    target_membership = course_membership_service.get_user_role(user_id, course_id)
    if not target_membership:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El miembro no existe en este curso",
        )
    
    # Actualizar el status
    updated_membership = course_membership_service.update_membership_status(
        user_id, course_id, data.status
    )
    
    if not updated_membership:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al actualizar el status del miembro",
        )
    
    # Asegurar que los campos datetime no sean None
    now = datetime.now(timezone.utc)
    membership_created_at = updated_membership.created_at or now
    membership_updated_at = updated_membership.updated_at or now
    
    action = "vetado" if data.status == "inactive" else "reactivado"
    
    return MemberUpdateResponse(
        message=f"Miembro {action} exitosamente",
        membership=CourseMembershipResponse(
            id=updated_membership.id,
            user_id=updated_membership.user_id,
            course_id=updated_membership.course_id,
            role=updated_membership.role,
            status=updated_membership.status,
            created_at=membership_created_at,
            updated_at=membership_updated_at,
        ),
    )


@router.delete("/{course_id}/members/{user_id}", status_code=status.HTTP_200_OK)
async def delete_member(
    course_id: str,
    user_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
) -> dict[str, str]:
    """Elimina la membresía de un miembro del curso (expulsar).
    
    Args:
        course_id: ID del curso.
        user_id: ID del usuario a expulsar.
        current_user: Usuario autenticado.
    
    Returns:
        Mensaje de confirmación.
    
    Raises:
        HTTPException: Si no tiene permisos, el miembro no existe o se intenta expulsar a sí mismo.
    """
    # Verificar permisos (la función lanza excepción si no tiene permisos)
    require_course_role({"admin", "moderator"}, course_id, current_user)
    
    # No permitir que un usuario se expulse a sí mismo
    if current_user.id == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes expulsarte a ti mismo",
        )
    
    # Verificar que el miembro existe
    target_membership = course_membership_service.get_user_role(user_id, course_id)
    if not target_membership:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El miembro no existe en este curso",
        )
    
    # Eliminar la membresía
    deleted = course_membership_service.delete_membership(user_id, course_id)
    
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al expulsar al miembro",
        )
    
    return {"message": "Miembro expulsado exitosamente"}


@router.delete("/{course_id}", status_code=status.HTTP_200_OK)
async def delete_course(
    course_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
) -> dict[str, str]:
    """Elimina un curso completamente.
    
    Args:
        course_id: ID del curso a eliminar.
        current_user: Usuario autenticado.
    
    Returns:
        Mensaje de confirmación.
    
    Raises:
        HTTPException: Si no tiene permisos o el curso no existe.
    """
    # Solo admin puede eliminar el curso
    require_course_role({"admin"}, course_id, current_user)
    
    # Verificar que el curso existe
    course = course_service.get_course_by_id(course_id)
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Curso no encontrado",
        )
    
    # Eliminar el curso y todas sus membresías
    deleted = course_service.delete_course(course_id)
    
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error al eliminar el curso",
        )
    
    return {"message": "Curso eliminado exitosamente"}


@router.post("/{course_id}/leave", response_model=CourseLeaveResponse, status_code=status.HTTP_200_OK)
async def leave_course(
    course_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
) -> CourseLeaveResponse:
    """Permite que un usuario abandone su propio curso.
    
    Si el usuario es admin y es el creador del curso, la propiedad se transfiere
    automáticamente a otro miembro según prioridad (admin > moderator > user).
    
    Args:
        course_id: ID del curso.
        current_user: Usuario autenticado.
    
    Returns:
        Mensaje de confirmación con información sobre transferencia si ocurrió.
    
    Raises:
        HTTPException: Si el usuario no es miembro, no hay otros miembros para transferir, etc.
    """
    # Obtener el curso primero para validar que existe
    course = course_service.get_course_by_id(course_id)
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Curso no encontrado",
        )
    
    # Verificar que el usuario es miembro del curso (permitir incluso si está inactivo)
    from app.repositories import course_membership_repository
    membership = course_membership_repository.get_by_user_and_course(current_user.id, course_id)
    
    if not membership:
        # Log para depuración
        import logging
        logger = logging.getLogger(__name__)
        logger.warning(
            f"Usuario {current_user.id} intentó abandonar curso {course_id} pero no tiene membresía"
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No perteneces a este curso",
        )
    
    # Si el usuario es admin y es el creador, transferir propiedad
    is_creator = course.created_by == current_user.id
    is_admin = membership.role == "admin"
    
    if is_admin and is_creator:
        # Buscar un nuevo propietario
        new_owner_id = course_service.find_new_owner_candidate(course_id, current_user.id)
        
        if not new_owner_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No puedes abandonar el curso. No hay otros miembros activos para transferir la propiedad.",
            )
        
        # Transferir la propiedad
        updated_course = course_service.transfer_course_ownership(course_id, new_owner_id)
        if not updated_course:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error al transferir la propiedad del curso",
            )
        
        # Obtener información del nuevo propietario para el mensaje
        from app.repositories import user_repository
        new_owner = user_repository.get_by_id(new_owner_id)
        new_owner_name = new_owner.name if new_owner else "otro miembro"
        
        # Eliminar la membresía del usuario actual
        deleted = course_membership_service.delete_membership(current_user.id, course_id)
        if not deleted:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error al abandonar el curso",
            )
        
        return CourseLeaveResponse(
            message=f"Has abandonado el curso. La propiedad ha sido transferida a {new_owner_name}.",
            ownership_transferred=True,
            new_owner_id=new_owner_id,
        )
    else:
        # Si no es admin creador, simplemente eliminar la membresía
        deleted = course_membership_service.delete_membership(current_user.id, course_id)
        
        if not deleted:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error al abandonar el curso",
            )
        
        return CourseLeaveResponse(
            message="Has abandonado el curso exitosamente",
            ownership_transferred=False,
            new_owner_id=None,
        )