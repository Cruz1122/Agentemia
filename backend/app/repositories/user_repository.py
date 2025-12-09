"""Repositorio para acceso a datos de usuarios.

Author: @Cruz1122
Version: 0.1.0
"""
from datetime import datetime, timezone
from bson import ObjectId
from app.core.database import get_collection
from app.models.user import User


def get_by_email(email: str) -> User | None:
    """Obtiene un usuario por su email.

    Args:
        email: Email del usuario.

    Returns:
        Usuario encontrado o None si no existe.
    """
    collection = get_collection("users")
    doc = collection.find_one({"email": email})
    if doc:
        return User.from_dict(doc)
    return None


def get_by_id(user_id: str) -> User | None:
    """Obtiene un usuario por su ID.

    Args:
        user_id: ID del usuario.

    Returns:
        Usuario encontrado o None si no existe.
    """
    collection = get_collection("users")
    try:
        doc = collection.find_one({"_id": ObjectId(user_id)})
        if doc:
            return User.from_dict(doc)
    except Exception:
        pass
    return None


def create(user: User) -> User:
    """Crea un nuevo usuario en la base de datos.

    Args:
        user: Usuario a crear (sin ID asignado).

    Returns:
        Usuario creado con ID asignado.
    """
    collection = get_collection("users")
    now = datetime.now(timezone.utc)
    user.created_at = now
    user.updated_at = now

    user_dict = user.to_dict(include_id=False)
    result = collection.insert_one(user_dict)
    user.id = str(result.inserted_id)
    return user


def update(user: User) -> User:
    """Actualiza un usuario existente.

    Args:
        user: Usuario con los datos actualizados.

    Returns:
        Usuario actualizado.
    """
    collection = get_collection("users")
    user.updated_at = datetime.now(timezone.utc)

    user_dict = user.to_dict(include_id=True)
    user_id = user_dict.pop("_id")
    collection.update_one({"_id": user_id}, {"$set": user_dict})
    return user

