"""Servicio de lógica de negocio para PIAA.

Author: @Cruz1122
Version: 0.1.0
"""
from app.models.materials import Material
from app.models.piaa import PIAAParsedPayload
from app.repositories import material_repository, piaa_repository, course_repository
from app.agents.piaa_parser import parse_piaa_material


def process_material_as_piaa(material_id: str) -> Material:
    """Procesa un material como PIAA.

    Valida que el material existe y pertenece al curso,
    lo marca como PIAA y encola/llama al Iris-parser.

    Args:
        material_id: ID del material a procesar.

    Returns:
        Material actualizado con is_piaa = True.

    Raises:
        ValueError: Si el material no existe o no pertenece a un curso válido.
    """
    # Validar que el material existe
    material = material_repository.get_by_id(material_id)
    if not material:
        raise ValueError(f"Material con ID {material_id} no encontrado")

    # Validar que el curso existe (verificar pertenencia al curso)
    course = course_repository.get_by_id(material.course_id)
    if not course:
        raise ValueError(f"El material pertenece a un curso inexistente: {material.course_id}")

    # Marcar el material como PIAA
    material.is_piaa = True
    material = material_repository.update(material)

    # Encolar/llamar al Iris-parser
    parse_piaa_material(material_id=material.id, course_id=material.course_id)

    return material


def get_piaa_parsed_by_course(course_id: str) -> PIAAParsedPayload | None:
    """Recupera el PIAA parseado actual de un curso.

    Obtiene la versión más reciente del PIAA parseado para el curso especificado.
    Este método expone el PIAA parseado para uso de otros servicios (Lucas, Simón, etc.).

    Args:
        course_id: ID del curso.

    Returns:
        PIAAParsedPayload más reciente o None si no existe.
    """
    return piaa_repository.get_latest_by_course_id(course_id)

