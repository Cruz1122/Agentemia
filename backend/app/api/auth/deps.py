"""Dependencias de seguridad para FastAPI.

Author: @Cruz1122
Version: 0.1.0
"""
from typing import Annotated
from fastapi import Depends, HTTPException, Request, status
from app.core.config import settings
from app.core.security import decode_access_token
from app.models.user import User
from app.repositories.user_repository import get_by_id


def get_current_user(request: Request) -> User:
    """Obtiene el usuario actual desde el token JWT en la cookie.

    Args:
        request: Request de FastAPI.

    Returns:
        Usuario autenticado.

    Raises:
        HTTPException: Si no hay token, es inválido o el usuario no existe/no está activo.
    """
    # Leer cookie
    token = request.cookies.get(settings.AUTH_COOKIE_NAME)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No se encontró token de autenticación",
        )

    # Decodificar token
    payload = decode_access_token(token)
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token inválido o expirado",
        )

    # Extraer ID del usuario
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token inválido",
        )

    # Cargar usuario
    user = get_by_id(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario no encontrado",
        )

    # Verificar que esté activo
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario inactivo",
        )

    return user


def get_current_active_user(current_user: Annotated[User, Depends(get_current_user)]) -> User:
    """Obtiene el usuario activo actual (wrapper de get_current_user).

    Args:
        current_user: Usuario obtenido de get_current_user.

    Returns:
        Usuario activo.
    """
    return current_user


def require_global_role(required_role: str | list[str]):
    """Factory que crea una dependencia que requiere un rol global específico.

    Args:
        required_role: Rol o lista de roles requeridos.

    Returns:
        Función dependencia que valida el rol.
    """
    def _check_role(current_user: Annotated[User, Depends(get_current_user)]) -> User:
        roles = [required_role] if isinstance(required_role, str) else required_role
        if current_user.global_role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes permisos suficientes",
            )
        return current_user

    return _check_role

