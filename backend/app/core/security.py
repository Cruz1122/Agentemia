"""Funciones de seguridad: hash de contraseñas, JWT y cookies.

Author: @Cruz1122
Version: 0.1.0
"""
from datetime import datetime, timedelta, timezone
from typing import Any
from fastapi import Response
from jose import jwt, JWTError
from passlib.context import CryptContext
from app.core.config import settings

# Contexto de hash con Argon2id
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")


def hash_password(plain: str) -> str:
    """Hashea una contraseña en texto plano usando Argon2id.

    Args:
        plain: Contraseña en texto plano.

    Returns:
        Hash de la contraseña.
    """
    return pwd_context.hash(plain)


def verify_password(plain: str, hashed: str) -> bool:
    """Verifica una contraseña contra su hash.

    Args:
        plain: Contraseña en texto plano.
        hashed: Hash almacenado.

    Returns:
        True si la contraseña coincide, False en caso contrario.
    """
    return pwd_context.verify(plain, hashed)


def create_access_token(payload: dict[str, Any], expires_delta: timedelta | None = None) -> str:
    """Crea un token JWT de acceso.

    Args:
        payload: Datos a incluir en el token.
        expires_delta: Tiempo de expiración. Si es None, usa el valor por defecto.

    Returns:
        Token JWT firmado.
    """
    to_encode = payload.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode.update({"exp": expire, "iat": datetime.now(timezone.utc)})
    encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)
    return encoded_jwt


def decode_access_token(token: str) -> dict[str, Any] | None:
    """Decodifica y verifica un token JWT.

    Args:
        token: Token JWT a decodificar.

    Returns:
        Payload del token si es válido, None en caso contrario.
    """
    try:
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        return payload
    except JWTError:
        return None


def set_auth_cookie(response: Response, token: str) -> None:
    """Configura la cookie de autenticación en la respuesta.

    Args:
        response: Objeto Response de FastAPI.
        token: Token JWT a almacenar en la cookie.
    """
    response.set_cookie(
        key=settings.AUTH_COOKIE_NAME,
        value=token,
        path="/",
        httponly=True,
        secure=settings.AUTH_COOKIE_SECURE,
        samesite=settings.AUTH_COOKIE_SAMESITE,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


def clear_auth_cookie(response: Response) -> None:
    """Limpia la cookie de autenticación.

    Args:
        response: Objeto Response de FastAPI.
    """
    response.set_cookie(
        key=settings.AUTH_COOKIE_NAME,
        value="",
        path="/",
        httponly=True,
        secure=settings.AUTH_COOKIE_SECURE,
        samesite=settings.AUTH_COOKIE_SAMESITE,
        max_age=0,
        expires=0,
    )
