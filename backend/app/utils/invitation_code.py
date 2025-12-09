"""Utilidades para generar códigos de invitación.

Author: @Cruz1122
Version: 0.1.0
"""
import random
import string
from app.repositories import course_repository


def generate_invitation_code() -> str:
    """Genera un código de invitación único en formato XXXX-XXXX.
    
    Returns:
        Código de invitación en formato XXXX-XXXX (8 caracteres alfanuméricos).
    """
    # Caracteres permitidos: letras mayúsculas y números
    chars = string.ascii_uppercase + string.digits
    
    # Generar código hasta encontrar uno único
    max_attempts = 100
    for _ in range(max_attempts):
        # Generar 8 caracteres aleatorios
        code = ''.join(random.choice(chars) for _ in range(8))
        # Formatear como XXXX-XXXX
        formatted_code = f"{code[:4]}-{code[4:]}"
        
        # Verificar que no exista ya
        existing_course = course_repository.get_by_invitation_code(formatted_code)
        if not existing_course:
            return formatted_code
    
    # Si después de 100 intentos no se encuentra uno único, lanzar error
    raise RuntimeError("No se pudo generar un código de invitación único después de múltiples intentos")

