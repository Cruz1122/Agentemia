"""Schemas Pydantic para endpoints de cursos.

Author: @Cruz1122
Version: 0.1.0
"""
from datetime import datetime
from typing import Literal
import re
from pydantic import BaseModel, Field, field_validator


class CourseResponse(BaseModel):
    """Respuesta con datos básicos de un curso."""

    id: str
    code: str
    name: str
    description: str
    period: str
    visibility: Literal["public", "private"]
    created_by: str
    invitation_code: str | None = None
    invitation_token: str | None = None
    color: str | None = None
    icon: str | None = None
    created_at: datetime
    updated_at: datetime


class CourseMembershipResponse(BaseModel):
    """Respuesta con datos de membresía de un usuario en un curso."""

    id: str
    user_id: str
    course_id: str
    role: Literal["user", "moderator", "admin"]
    status: Literal["active", "inactive"]
    created_at: datetime | None = None
    updated_at: datetime | None = None


class CourseWithMembershipResponse(BaseModel):
    """Respuesta con datos de curso y membresía del usuario."""

    id: str
    code: str
    name: str
    description: str
    period: str
    visibility: Literal["public", "private"]
    created_by: str
    created_by_name: str  # Nombre del creador/administrador
    invitation_code: str | None = None
    invitation_token: str | None = None
    color: str | None = None
    icon: str | None = None
    created_at: datetime
    updated_at: datetime
    # Datos de membresía
    role: Literal["user", "moderator", "admin"]
    status: Literal["active", "inactive"]


class CourseCreateRequest(BaseModel):
    """Request para crear un nuevo curso."""

    code: str = Field(..., min_length=1, max_length=7)  # XXX-XXX = 7 caracteres
    name: str = Field(..., min_length=1, max_length=50)  # Máximo 50 caracteres
    description: str = Field(default="", max_length=1000)
    period: str = Field(..., min_length=1, max_length=50)
    visibility: Literal["public", "private"] = "private"
    invitation_code: str | None = Field(default=None, max_length=100)
    color: str | None = Field(default=None, max_length=7)
    icon: str | None = Field(default=None, max_length=50)
    
    @field_validator("code")
    @classmethod
    def validate_code(cls, v: str) -> str:
        """Valida que el código tenga formato XXX-XXX."""
        # Remover espacios y convertir a mayúsculas
        v = v.replace(" ", "").replace("-", "").upper()
        
        # Debe tener exactamente 6 caracteres alfanuméricos
        if len(v) != 6:
            raise ValueError(
                'El código debe tener exactamente 6 caracteres alfanuméricos (formato: XXX-XXX)'
            )
        
        # Validar que sean alfanuméricos
        if not v.isalnum():
            raise ValueError(
                'El código solo puede contener letras y números'
            )
        
        # Formatear como XXX-XXX
        return f"{v[:3]}-{v[3:]}"
    
    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        """Valida que el nombre no exceda el límite de caracteres."""
        v = v.strip()
        if len(v) > 50:
            raise ValueError(
                f'El nombre no puede exceder 50 caracteres (actual: {len(v)})'
            )
        return v
    
    @field_validator("color")
    @classmethod
    def validate_color(cls, v: str | None) -> str | None:
        """Valida que el color sea un código hexadecimal válido."""
        if v is None:
            return v
        
        # Regex para validar formato hexadecimal: #RRGGBB
        hex_pattern = re.compile(r'^#[0-9A-Fa-f]{6}$')
        
        if not hex_pattern.match(v):
            raise ValueError(
                'El color debe ser un código hexadecimal válido en formato #RRGGBB (ej: #7c3bed)'
            )
        
        return v.lower()  # Normalizar a minúsculas


class CourseJoinRequest(BaseModel):
    """Request para unirse a un curso por código de invitación."""

    code: str = Field(..., min_length=1, max_length=10)
    
    @field_validator("code")
    @classmethod
    def validate_code(cls, v: str) -> str:
        """Normaliza el código de invitación al formato XXXX-XXXX."""
        if not v or not v.strip():
            raise ValueError("El código de invitación es requerido. Ingresa un código válido.")
        
        # Remover espacios y convertir a mayúsculas
        normalized = v.replace(" ", "").replace("-", "").upper()
        
        # Validar que tenga exactamente 8 caracteres alfanuméricos
        if len(normalized) != 8:
            raise ValueError(
                "El código de invitación debe tener exactamente 8 caracteres alfanuméricos (formato: XXXX-XXXX). Verifica que hayas ingresado el código completo."
            )
        
        if not normalized.isalnum():
            raise ValueError(
                "El código de invitación solo puede contener letras y números. No se permiten caracteres especiales."
            )
        
        # Formatear como XXXX-XXXX
        return f"{normalized[:4]}-{normalized[4:]}"


class CourseJoinResponse(BaseModel):
    """Respuesta al unirse a un curso."""

    course: CourseResponse
    membership: CourseMembershipResponse
    message: str = "Te has unido exitosamente al curso"


class CourseInvitationLinkResponse(BaseModel):
    """Respuesta con el enlace de invitación generado."""

    invitation_link: str


class CourseJoinByLinkRequest(BaseModel):
    """Request para unirse a un curso por enlace de invitación."""

    token: str = Field(..., min_length=1)


class CourseInvitationInfoResponse(BaseModel):
    """Respuesta con información básica del curso para mostrar antes de unirse."""

    name: str
    description: str
    period: str


class CourseMemberCounts(BaseModel):
    """Conteo de miembros por rol en un curso."""

    admin: int = 0
    moderator: int = 0
    user: int = 0


class CourseProfessorResponse(BaseModel):
    """Respuesta con datos de un profesor del curso."""

    name: str
    email: str


class CourseSummaryResponse(BaseModel):
    """Respuesta con resumen de un curso para la vista de detalle."""

    name: str
    description: str
    period: str
    visibility: Literal["public", "private"]
    user_role: Literal["user", "moderator", "admin"]
    objectives: str | None = None
    professors: list[CourseProfessorResponse] = []
    member_counts: CourseMemberCounts | None = None


class CourseMemberResponse(BaseModel):
    """Respuesta con datos de un miembro del curso."""

    user_id: str
    name: str
    email: str  # Puede estar enmascarado según permisos
    role: Literal["user", "moderator", "admin"]
    status: Literal["active", "inactive"]
    joined_at: datetime | None = None  # created_at de la membresía


class CourseMembersResponse(BaseModel):
    """Respuesta con lista de miembros de un curso."""

    members: list[CourseMemberResponse]


class MemberRoleUpdateRequest(BaseModel):
    """Request para actualizar el rol de un miembro."""

    role: Literal["user", "moderator", "admin"]


class MemberStatusUpdateRequest(BaseModel):
    """Request para actualizar el status de un miembro."""

    status: Literal["active", "inactive"]


class MemberUpdateResponse(BaseModel):
    """Respuesta al actualizar un miembro."""

    message: str
    membership: CourseMembershipResponse


class CourseLeaveResponse(BaseModel):
    """Respuesta al abandonar un curso."""

    message: str
    ownership_transferred: bool
    new_owner_id: str | None = None