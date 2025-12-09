"""Servicio de autenticación.

Author: @Cruz1122
Version: 0.1.0
"""
from fastapi import HTTPException, status
from app.api.auth.schemas import UserRegisterRequest
from app.core.security import hash_password, verify_password
from app.models.user import User
from app.repositories.user_repository import get_by_email, create


def register(data: UserRegisterRequest) -> User:
    """Registra un nuevo usuario.

    Args:
        data: Datos de registro del usuario.

    Returns:
        Usuario creado.

    Raises:
        HTTPException: Si el email ya está registrado.
    """
    # Verificar que el email no exista
    existing_user = get_by_email(data.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El email ya está registrado",
        )

    # Hashear contraseña
    password_hash = hash_password(data.password)

    # Crear usuario
    user = User.create_new(
        email=data.email,
        password_hash=password_hash,
        name=data.name,
        profile_type=data.profile_type or "student",
        global_role="user",
    )

    # Guardar en BD
    return create(user)


def authenticate(email: str, password: str) -> User | None:
    """Autentica un usuario con email y contraseña.

    Args:
        email: Email del usuario.
        password: Contraseña en texto plano.

    Returns:
        Usuario autenticado o None si las credenciales son inválidas.
    """
    # Buscar usuario por email
    user = get_by_email(email)
    if not user:
        return None

    # Verificar que esté activo
    if not user.is_active:
        return None

    # Verificar contraseña
    if not verify_password(password, user.password_hash):
        return None

    return user

