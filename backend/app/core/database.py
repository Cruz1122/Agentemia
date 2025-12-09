"""Conexión y configuración de MongoDB.

Author: @Cruz1122
Version: 0.1.0
"""
from pymongo import MongoClient
from pymongo.database import Database
from pymongo.collection import Collection
from app.core.config import settings

_client: MongoClient | None = None
_database: Database | None = None


def get_client() -> MongoClient:
    """Obtiene o crea el cliente de MongoDB (singleton)."""
    global _client
    if _client is None:
        _client = MongoClient(settings.MONGO_URI)
    return _client


def get_database() -> Database:
    """Obtiene la base de datos configurada."""
    global _database
    if _database is None:
        client = get_client()
        _database = client[settings.MONGO_DB_NAME]
    return _database


def get_collection(name: str) -> Collection:
    """Obtiene una colección de la base de datos."""
    db = get_database()
    return db[name]


def init_indexes():
    """Inicializa los índices necesarios en las colecciones."""
    db = get_database()

    # Índice único en email de usuarios
    users_collection = db["users"]
    users_collection.create_index("email", unique=True)
    
    # Índices para courses
    courses_collection = db["courses"]
    courses_collection.create_index("code")
    courses_collection.create_index("created_by")
    courses_collection.create_index("period")
    
    # Índices para course_memberships
    memberships_collection = db["course_memberships"]
    # Índice compuesto único para evitar membresías duplicadas
    memberships_collection.create_index(
        [("user_id", 1), ("course_id", 1)],
        unique=True
    )
    # Índice para consultas por usuario
    memberships_collection.create_index("user_id")
    # Índice para consultas por curso
    memberships_collection.create_index("course_id")


def close_connection():
    """Cierra la conexión con MongoDB."""
    global _client, _database
    if _client:
        _client.close()
        _client = None
        _database = None

