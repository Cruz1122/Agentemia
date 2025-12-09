"""Router de endpoints de cursos.

Author: @Cruz1122
Version: 0.1.0
"""
from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, status
from app.api.auth.deps import get_current_user
from app.models.user import User
from app.api.courses.schemas import (
    CourseResponse,
    CourseWithMembershipResponse,
    CourseCreateRequest,
)
from app.services import course_service

router = APIRouter()


@router.get("/me", response_model=list[CourseWithMembershipResponse])
async def get_my_courses(
    current_user: Annotated[User, Depends(get_current_user)],
) -> list[CourseWithMembershipResponse]:
    """Obtiene todas las materias del usuario autenticado.

    Args:
        current_user: Usuario autenticado.

    Returns:
        Lista de cursos con datos de membresía del usuario.
    """
    return course_service.get_user_courses(current_user.id)


@router.get("/{course_id}", response_model=CourseResponse)
async def get_course(
    course_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
) -> CourseResponse:
    """Obtiene los detalles de una materia específica.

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
    """Crea una nueva materia.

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
        color=course.color,
        icon=course.icon,
        created_at=course.created_at,
        updated_at=course.updated_at,
    )

