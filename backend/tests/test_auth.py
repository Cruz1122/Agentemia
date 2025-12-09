"""Tests de integración para autenticación.

Author: @Cruz1122
Version: 0.1.0
"""
import pytest
from fastapi.testclient import TestClient
from app.main import create_app
from app.core.database import get_collection, close_connection


@pytest.fixture(scope="function")
def client():
    """Cliente de prueba con base de datos limpia."""
    app = create_app()
    client = TestClient(app)

    # Limpiar colección de usuarios antes de cada test
    users_collection = get_collection("users")
    users_collection.delete_many({})

    yield client

    # Limpiar después del test
    users_collection.delete_many({})


def test_register_new_user(client: TestClient):
    """Test: registro de usuario nuevo."""
    response = client.post(
        "/auth/register",
        json={
            "email": "test@example.com",
            "password": "password123",
            "name": "Test User",
            "profile_type": "student",
        },
    )

    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "test@example.com"
    assert data["name"] == "Test User"
    assert data["profile_type"] == "student"
    assert data["global_role"] == "user"
    assert data["is_active"] is True
    assert "id" in data

    # Verificar que se seteo la cookie
    assert "auth_token" in response.cookies

    # Verificar que el usuario se creó en la BD
    users_collection = get_collection("users")
    user_doc = users_collection.find_one({"email": "test@example.com"})
    assert user_doc is not None
    assert user_doc["name"] == "Test User"


def test_register_duplicate_email(client: TestClient):
    """Test: registro con email duplicado."""
    # Crear usuario primero
    client.post(
        "/auth/register",
        json={
            "email": "test@example.com",
            "password": "password123",
            "name": "Test User",
        },
    )

    # Intentar registrar con el mismo email
    response = client.post(
        "/auth/register",
        json={
            "email": "test@example.com",
            "password": "password456",
            "name": "Another User",
        },
    )

    assert response.status_code == 400
    assert "ya está registrado" in response.json()["detail"].lower()


def test_login_valid_credentials(client: TestClient):
    """Test: login con credenciales válidas."""
    # Registrar usuario primero
    client.post(
        "/auth/register",
        json={
            "email": "test@example.com",
            "password": "password123",
            "name": "Test User",
        },
    )

    # Login
    response = client.post(
        "/auth/login",
        json={
            "email": "test@example.com",
            "password": "password123",
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "test@example.com"
    assert "auth_token" in response.cookies


def test_login_invalid_credentials(client: TestClient):
    """Test: login con credenciales inválidas."""
    # Registrar usuario primero
    client.post(
        "/auth/register",
        json={
            "email": "test@example.com",
            "password": "password123",
            "name": "Test User",
        },
    )

    # Login con contraseña incorrecta
    response = client.post(
        "/auth/login",
        json={
            "email": "test@example.com",
            "password": "wrongpassword",
        },
    )

    assert response.status_code == 401
    assert "inválidas" in response.json()["detail"].lower()

    # Login con email inexistente
    response = client.post(
        "/auth/login",
        json={
            "email": "nonexistent@example.com",
            "password": "password123",
        },
    )

    assert response.status_code == 401


def test_me_without_cookie(client: TestClient):
    """Test: /auth/me sin cookie."""
    response = client.get("/auth/me")
    assert response.status_code == 401


def test_me_with_valid_cookie(client: TestClient):
    """Test: /auth/me con cookie válida."""
    # Registrar y obtener cookie
    register_response = client.post(
        "/auth/register",
        json={
            "email": "test@example.com",
            "password": "password123",
            "name": "Test User",
        },
    )
    assert register_response.status_code == 201

    # Usar la cookie para /auth/me
    response = client.get("/auth/me", cookies=register_response.cookies)
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "test@example.com"
    assert data["name"] == "Test User"


def test_logout(client: TestClient):
    """Test: logout limpia la cookie."""
    # Registrar y obtener cookie
    register_response = client.post(
        "/auth/register",
        json={
            "email": "test@example.com",
            "password": "password123",
            "name": "Test User",
        },
    )

    # Logout
    response = client.post("/auth/logout", cookies=register_response.cookies)
    assert response.status_code == 204

    # Verificar que la cookie fue limpiada (max_age=0)
    cookie = response.cookies.get("auth_token")
    assert cookie == "" or cookie is None

