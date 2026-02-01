"""Repositorio para acceso a datos de PIAA parseados.

Author: @Cruz1122
Version: 0.1.0
"""
from bson import ObjectId
from app.core.database import get_collection
from app.models.piaa import PIAAParsedPayload


def create(piaa: PIAAParsedPayload) -> PIAAParsedPayload:
    """Crea un nuevo PIAA parseado en la base de datos.

    Args:
        piaa: Instancia de PIAAParsedPayload a crear.

    Returns:
        PIAAParsedPayload creado con su ID asignado.
    """
    collection = get_collection("piaa_parsed")
    piaa_dict = piaa.to_dict(include_id=False)
    result = collection.insert_one(piaa_dict)
    piaa.id = str(result.inserted_id)
    return piaa


def get_by_course_id(course_id: str) -> PIAAParsedPayload | None:
    """Obtiene el PIAA parseado más reciente de un curso.

    Args:
        course_id: ID del curso.

    Returns:
        PIAAParsedPayload más reciente o None si no existe.
    """
    return get_latest_by_course_id(course_id)


def get_by_material_id(material_id: str) -> PIAAParsedPayload | None:
    """Obtiene el PIAA parseado de un material.

    Args:
        material_id: ID del material.

    Returns:
        PIAAParsedPayload encontrado o None si no existe.
    """
    collection = get_collection("piaa_parsed")
    doc = collection.find_one({"material_id": material_id})
    if doc:
        return PIAAParsedPayload.from_dict(doc)
    return None


def get_latest_by_course_id(course_id: str) -> PIAAParsedPayload | None:
    """Obtiene la versión más reciente del PIAA parseado de un curso.

    Prioriza por versión (mayor) y luego por fecha de extracción (más reciente).

    Args:
        course_id: ID del curso.

    Returns:
        PIAAParsedPayload más reciente o None si no existe.
    """
    collection = get_collection("piaa_parsed")
    # Ordenar por versión descendente y luego por extracted_at descendente
    doc = collection.find_one(
        {"course_id": course_id},
        sort=[("version", -1), ("extracted_at", -1)]
    )
    if doc:
        return PIAAParsedPayload.from_dict(doc)
    return None

