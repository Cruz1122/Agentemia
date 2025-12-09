"""Repositorio para acceso a datos de cursos.

Author: @Cruz1122
Version: 0.1.0
"""
from bson import ObjectId
from app.core.database import get_collection
from app.models.course import Course


def create(course: Course) -> Course:
    """Crea un nuevo curso en la base de datos.

    Args:
        course: Instancia de Course a crear.

    Returns:
        Course creado con su ID asignado.
    """
    collection = get_collection("courses")
    course_dict = course.to_dict(include_id=False)
    result = collection.insert_one(course_dict)
    course.id = str(result.inserted_id)
    return course


def get_by_id(course_id: str) -> Course | None:
    """Obtiene un curso por su ID.

    Args:
        course_id: ID del curso.

    Returns:
        Course encontrado o None si no existe.
    """
    collection = get_collection("courses")
    try:
        doc = collection.find_one({"_id": ObjectId(course_id)})
        if doc:
            return Course.from_dict(doc)
    except Exception:
        pass
    return None


def get_by_user_id(user_id: str) -> list[Course]:
    """Obtiene todos los cursos donde el usuario tiene membresía activa.

    Args:
        user_id: ID del usuario.

    Returns:
        Lista de cursos del usuario.
    """
    # Primero obtenemos las membresías activas del usuario
    memberships_collection = get_collection("course_memberships")
    memberships = memberships_collection.find(
        {"user_id": user_id, "status": "active"}
    )
    
    # Extraemos los IDs de los cursos
    course_ids = [ObjectId(m["course_id"]) for m in memberships]
    
    if not course_ids:
        return []
    
    # Obtenemos los cursos
    courses_collection = get_collection("courses")
    courses_docs = courses_collection.find({"_id": {"$in": course_ids}})
    
    return [Course.from_dict(doc) for doc in courses_docs]


def get_all() -> list[Course]:
    """Obtiene todos los cursos.

    Returns:
        Lista de todos los cursos.
    """
    collection = get_collection("courses")
    docs = collection.find()
    return [Course.from_dict(doc) for doc in docs]


def update(course: Course) -> Course:
    """Actualiza un curso existente.

    Args:
        course: Instancia de Course con los datos actualizados.

    Returns:
        Course actualizado.
    """
    collection = get_collection("courses")
    course_dict = course.to_dict(include_id=False)
    collection.update_one(
        {"_id": ObjectId(course.id)},
        {"$set": course_dict}
    )
    return course


def delete(course_id: str) -> bool:
    """Elimina un curso por su ID.

    Args:
        course_id: ID del curso a eliminar.

    Returns:
        True si se eliminó, False si no existía.
    """
    collection = get_collection("courses")
    result = collection.delete_one({"_id": ObjectId(course_id)})
    return result.deleted_count > 0

