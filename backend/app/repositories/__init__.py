"""Repositorios de acceso a datos."""
from app.repositories import (
    user_repository,
    course_repository,
    course_membership_repository,
    material_repository,
    piaa_repository,
)

__all__ = [
    "user_repository",
    "course_repository",
    "course_membership_repository",
    "material_repository",
    "piaa_repository",
]

