"""Utilidades para generar y verificar tokens de invitación para cursos.

Author: @Cruz1122
Version: 0.1.0
"""
from datetime import timedelta
from app.core.security import create_access_token, decode_access_token


def generate_invitation_token(course_id: str) -> str:
    """Genera un token JWT de invitación para un curso.

    Args:
        course_id: ID del curso.

    Returns:
        Token JWT firmado con expiración de 1 año.
    """
    payload = {
        "course_id": course_id,
        "type": "invitation",
    }
    
    # Token con expiración de 1 año
    expires_delta = timedelta(days=365)
    token = create_access_token(payload, expires_delta=expires_delta)
    
    return token


def verify_invitation_token(token: str) -> dict | None:
    """Verifica y decodifica un token de invitación.

    Args:
        token: Token JWT a verificar.

    Returns:
        Payload del token si es válido, None en caso contrario.
    """
    payload = decode_access_token(token)
    
    if not payload:
        return None
    
    # Verificar que el token sea de tipo invitación
    if payload.get("type") != "invitation":
        return None
    
    # Verificar que tenga course_id
    if not payload.get("course_id"):
        return None
    
    return payload

