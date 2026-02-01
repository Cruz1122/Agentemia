"""Repositorio para acceso a datos de materiales.

Author: @Cruz1122
Version: 0.1.0
"""
from bson import ObjectId
from app.core.database import get_collection
from app.models.materials import Material


def get_by_id(material_id: str) -> Material | None:
    """Obtiene un material por su ID.

    Args:
        material_id: ID del material.

    Returns:
        Material encontrado o None si no existe.
    """
    collection = get_collection("materials")
    try:
        doc = collection.find_one({"_id": ObjectId(material_id)})
        if doc:
            return Material.from_dict(doc)
    except Exception:
        pass
    return None


def get_by_course_id(course_id: str) -> list[Material]:
    """Obtiene todos los materiales de un curso.

    Args:
        course_id: ID del curso.

    Returns:
        Lista de materiales del curso.
    """
    collection = get_collection("materials")
    docs = collection.find({"course_id": course_id})
    return [Material.from_dict(doc) for doc in docs]


def update(material: Material) -> Material:
    """Actualiza un material existente.

    Args:
        material: Instancia de Material con los datos actualizados.

    Returns:
        Material actualizado.
    """
    collection = get_collection("materials")
    material_dict = material.to_dict(include_id=False)
    collection.update_one(
        {"_id": ObjectId(material.id)},
        {"$set": material_dict}
    )
    return material

