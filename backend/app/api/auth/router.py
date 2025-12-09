"""Router de autenticación.

Author: @Cruz1122
Version: 0.1.0
"""
from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException, Response, status
from app.api.auth.deps import get_current_user
from app.api.auth.schemas import UserLoginRequest, UserRegisterRequest, UserResponse
from app.core.security import create_access_token, set_auth_cookie, clear_auth_cookie
from app.models.user import User
from app.services.auth_service import authenticate, register

router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register_user(
    data: UserRegisterRequest,
    response: Response,
) -> UserResponse:
    """Registra un nuevo usuario.

    Args:
        data: Datos de registro.
        response: Objeto Response para setear cookies.

    Returns:
        Datos del usuario registrado.
    """
    user = register(data)

    # Crear token
    token = create_access_token(
        payload={
            "sub": user.id,
            "gr": user.global_role,
            "pt": user.profile_type,
        }
    )

    # Setear cookie
    set_auth_cookie(response, token)

    # Convertir a respuesta
    return UserResponse(
        id=user.id,
        email=user.email,
        name=user.name,
        profile_type=user.profile_type,
        global_role=user.global_role,
        is_active=user.is_active,
        created_at=user.created_at,
        updated_at=user.updated_at,
    )


@router.post("/login", response_model=UserResponse)
async def login_user(
    data: UserLoginRequest,
    response: Response,
) -> UserResponse:
    """Inicia sesión con email y contraseña.

    Args:
        data: Credenciales de login.
        response: Objeto Response para setear cookies.

    Returns:
        Datos del usuario autenticado.

    Raises:
        HTTPException: Si las credenciales son inválidas.
    """
    user = authenticate(data.email, data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales inválidas",
        )

    # Crear token
    token = create_access_token(
        payload={
            "sub": user.id,
            "gr": user.global_role,
            "pt": user.profile_type,
        }
    )

    # Setear cookie
    set_auth_cookie(response, token)

    # Convertir a respuesta
    return UserResponse(
        id=user.id,
        email=user.email,
        name=user.name,
        profile_type=user.profile_type,
        global_role=user.global_role,
        is_active=user.is_active,
        created_at=user.created_at,
        updated_at=user.updated_at,
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout_user(response: Response) -> None:
    """Cierra la sesión del usuario.

    Args:
        response: Objeto Response para limpiar cookies.
    """
    clear_auth_cookie(response)


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: Annotated[User, Depends(get_current_user)],
) -> UserResponse:
    """Obtiene la información del usuario actual.

    Args:
        current_user: Usuario actual obtenido de la dependencia.

    Returns:
        Datos del usuario actual.
    """
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        name=current_user.name,
        profile_type=current_user.profile_type,
        global_role=current_user.global_role,
        is_active=current_user.is_active,
        created_at=current_user.created_at,
        updated_at=current_user.updated_at,
    )

