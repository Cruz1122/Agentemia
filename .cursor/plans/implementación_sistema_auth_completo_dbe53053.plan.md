---
name: Implementación Sistema Auth Completo
overview: "Implementación completa del sistema de autenticación siguiendo la arquitectura especificada: backend con FastAPI (JWT en cookies HttpOnly, Argon2id, guards), frontend con Next.js 16 (páginas login/registro, layout protegido, cliente API)."
todos:
  - id: backend-deps
    content: Añadir dependencias JWT, passlib, pydantic-settings a requirements.txt
    status: completed
  - id: backend-config
    content: Crear backend/app/core/config.py con Settings y variables de entorno
    status: completed
  - id: backend-database
    content: Crear backend/app/core/database.py con conexión MongoDB e inicialización de índices
    status: completed
  - id: backend-security
    content: Crear backend/app/core/security.py con hash, JWT y funciones de cookies
    status: completed
  - id: backend-user-model
    content: Crear backend/app/models/user.py con modelo User
    status: completed
  - id: backend-user-repo
    content: Crear backend/app/repositories/user_repository.py con CRUD de usuarios
    status: completed
  - id: backend-membership-repo
    content: Crear backend/app/repositories/course_membership_repository.py (estructura básica)
    status: completed
  - id: backend-auth-schemas
    content: Crear backend/app/api/auth/schemas.py con Pydantic models
    status: completed
  - id: backend-auth-service
    content: Crear backend/app/services/auth_service.py con register y authenticate
    status: completed
  - id: backend-auth-router
    content: Crear backend/app/api/auth/router.py con endpoints /register, /login, /logout, /me
    status: completed
  - id: backend-auth-deps
    content: Crear backend/app/api/auth/deps.py con get_current_user y require_global_role
    status: completed
  - id: backend-course-deps
    content: Crear backend/app/api/courses/deps.py con get_course_membership y require_course_role
    status: completed
  - id: backend-main-integration
    content: Integrar router de auth en main.py y inicializar MongoDB
    status: completed
  - id: backend-tests
    content: Crear backend/tests/test_auth.py con tests de integración
    status: completed
  - id: backend-env
    content: Actualizar infra/env/backend.env con variables de autenticación
    status: completed
  - id: frontend-labels
    content: Crear frontend/src/labels/auth.ts y exportar en index.ts
    status: completed
  - id: frontend-api-client
    content: Crear frontend/src/lib/api/auth.ts con funciones register, login, logout, getMe
    status: completed
  - id: frontend-api-errors
    content: Crear frontend/src/lib/api/errors.ts con helper de manejo de errores
    status: completed
  - id: frontend-login-page
    content: Crear frontend/app/(auth)/login/page.tsx con formulario HTML básico
    status: completed
  - id: frontend-register-page
    content: Crear frontend/app/(auth)/register/page.tsx con formulario HTML básico
    status: completed
  - id: frontend-protected-layout
    content: Crear frontend/app/(app)/layout.tsx con protección SSR y redirección
    status: completed
  - id: frontend-user-context
    content: Crear frontend/src/context/UserContext.tsx (opcional) con provider y hook
    status: completed
  - id: changelog-update
    content: Actualizar CHANGELOG.md con todas las features añadidas
    status: completed
---

# Plan de Implementación - Sistema de Autenticación

## Resumen

Implementación completa de autenticación con JWT en cookies HttpOnly, usando Argon2id para hash de contraseñas, y separación clara de responsabilidades entre core/security, services, repositories y API. Frontend con Next.js 16 App Router, páginas básicas sin estilos.

## Backend

### 1. Dependencias (`backend/requirements.txt`)

- Añadir: `python-jose[cryptography]==3.3.0` (JWT), `passlib[argon2]==1.7.4 `(hash), `pydantic-settings==2.5.2` (config), `bcrypt==4.2.0` (opcional, para argon2-cffi si es necesario)

### 2. Configuración (`backend/app/core/config.py`)

- Crear clase `Settings` con `BaseSettings` de pydantic-settings
- Variables: `JWT_SECRET_KEY`, `JWT_ALGORITHM="HS256"`, `ACCESS_TOKEN_EXPIRE_MINUTES=480`, `AUTH_COOKIE_NAME="auth_token"`, `AUTH_COOKIE_SECURE`, `AUTH_COOKIE_SAMESITE="lax"`
- Leer desde `.env` via `env_file`
- Instancia global `settings = Settings()`
- Configurar MongoDB: `MONGO_URI`, `MONGO_DB_NAME` → cliente PyMongo singleton

### 3. Conexión MongoDB (`backend/app/core/database.py`)

- Cliente PyMongo con singleton pattern
- Función `get_database()` que retorna la BD configurada
- Función `get_collection(name: str)` para acceso a colecciones
- Inicialización de índices (único en `users.email`)

### 4. Seguridad (`backend/app/core/security.py`)

- `hash_password(plain: str) -> str`: usa `passlib` con contexto Argon2id
- `verify_password(plain: str, hashed: str) -> bool`: verificación con passlib
- `create_access_token(payload: dict, expires_delta: timedelta) -> str`: JWT con `python-jose`, agrega `exp`/`iat`
- `decode_access_token(token: str) -> dict | None`: verificación y decodificación, manejo de excepciones
- `set_auth_cookie(response: Response, token: str)`: configura cookie HttpOnly con settings
- `clear_auth_cookie(response: Response)`: limpia cookie con expiración pasada

### 5. Modelo de Usuario (`backend/app/models/user.py`)

- Clase `User` (dataclass o Pydantic BaseModel según preferencia)
- Campos: `id: str`, `email: str`, `password_hash: str`, `name: str`, `profile_type: Literal["student", "teacher"]`, `global_role: Literal["user", "admin", "superadmin"]`, `is_active: bool`, `created_at: datetime`, `updated_at: datetime`
- Métodos de serialización/deserialización para MongoDB

### 6. Repositorio de Usuario (`backend/app/repositories/user_repository.py`)

- `get_by_email(email: str) -> User | None`
- `get_by_id(id: str) -> User | None`
- `create(user: User) -> User`: genera `id` (ObjectId → str), timestamps, inserta en MongoDB
- `update(user: User) -> User`: actualiza `updated_at`
- Asegurar índice único en `email` al inicializar

### 7. Repositorio de Membresía (`backend/app/repositories/course_membership_repository.py`)

- `get_by_user_and_course(user_id: str, course_id: str) -> CourseMembership | None`
- Estructura básica para usar después (por ahora solo definición mínima)

### 8. Esquemas Pydantic (`backend/app/api/auth/schemas.py`)

- `UserRegisterRequest`: `email`, `password`, `name`, `profile_type: Optional[Literal["student", "teacher"]] = "student"`
- `UserLoginRequest`: `email`, `password`
- `UserResponse`: `id`, `email`, `name`, `profile_type`, `global_role`, `is_active`, `created_at`, `updated_at`
- Validaciones: email válido (EmailStr de Pydantic), password min length (p.ej. 8), name no vacío

### 9. Servicio de Auth (`backend/app/services/auth_service.py`)

- `register(data: UserRegisterRequest) -> User`: valida email único (repo), hash password, crea User con `global_role="user"`, `is_active=True`, guarda via repo
- `authenticate(email: str, password: str) -> User | None`: busca por email, verifica `is_active`, verifica password, retorna User o None

### 10. Router de Auth (`backend/app/api/auth/router.py`)

- `POST /auth/register`: recibe `UserRegisterRequest`, llama `auth_service.register`, crea token con payload `{"sub": user.id, "gr": user.global_role, "pt": user.profile_type}`, `set_auth_cookie`, retorna `UserResponse`
- `POST /auth/login`: recibe `UserLoginRequest`, llama `auth_service.authenticate`, si None → 401 con mensaje genérico, si OK crea token y cookie, retorna `UserResponse`
- `POST /auth/logout`: `clear_auth_cookie`, retorna 204 o mensaje simple
- `GET /auth/me`: depende de `get_current_user`, retorna `UserResponse`

### 11. Dependencias de Seguridad (`backend/app/api/auth/deps.py`)

- `get_current_user(request: Request) -> User`: lee cookie `auth_token`, decodifica JWT, extrae `sub` (id), carga usuario desde repo, valida `is_active`, retorna User o lanza `HTTPException(401)`
- `get_current_active_user`: wrap de `get_current_user` (revalida `is_active`)
- `require_global_role(required_role: str | list[str])`: dependencia que recibe user (de `get_current_user`), verifica `user.global_role` está en `required_role`, si no → 403

### 12. Dependencias de Cursos (`backend/app/api/courses/deps.py`)

- `get_course_membership(user: User, course_id: str) -> CourseMembership`: busca en repo, valida status active, si no → 403/404
- `require_course_role(required_roles: set[str])`: dependencia que usa `get_current_user` + `course_id` (path param), llama `get_course_membership`, verifica `membership.role` en `required_roles`, si no → 403

### 13. Integración en Main (`backend/app/main.py`)

- Importar y montar router: `from app.api.auth.router import router as auth_router`, `app.include_router(auth_router, prefix="/auth", tags=["auth"])`
- Inicializar conexión MongoDB e índices al startup

### 14. Tests (`backend/tests/test_auth.py`)

- Test registro: usuario nuevo → 201 + cookie + doc creado, email duplicado → 400
- Test login: credenciales válidas → 200 + cookie, inválidas → 401
- Test `/auth/me`: sin cookie → 401, con cookie válida → 200
- Test `require_global_role`: rol insuficiente → 403
- Test `require_course_role`: sin membership → 403

## Frontend

### 15. Cliente de API (`frontend/src/lib/api/auth.ts`)

- Función `register(data: {email, password, name, profile_type?})`: `fetch` a `/auth/register`, `credentials: "include"`, método POST, body JSON
- Función `login(data: {email, password})`: similar a register
- Función `logout()`: POST a `/auth/logout`, `credentials: "include"`
- Función `getMe()`: GET a `/auth/me`, `credentials: "include"`, retorna usuario o lanza error
- Helper de manejo de errores: parsear `response.json()` para extraer `detail` (formato estándar de FastAPI)

### 16. Labels de Auth (`frontend/src/labels/auth.ts`)

- Labels: `loginTitle`, `registerTitle`, `emailLabel`, `passwordLabel`, `nameLabel`, `profileTypeLabel`, `studentOption`, `teacherOption`, `loginButton`, `registerButton`, `invalidCredentials`, `emailExists`, `logoutSuccess`, etc.
- Exportar en `frontend/src/labels/index.ts`

### 17. Página de Login (`frontend/app/(auth)/login/page.tsx`)

- Formulario HTML básico sin estilos: email (input type="email"), password (input type="password")
- Estado local para email/password
- Validación básica cliente: email formato, password no vacío
- Submit: llamar `login()`, si 200 → `redirect("/")` (o ruta home logueado), si error → mostrar mensaje desde labels
- Usar labels para todos los textos

### 18. Página de Registro (`frontend/app/(auth)/register/page.tsx`)

- Formulario HTML básico: name, email, profile_type (select: student/teacher), password
- Misma lógica: submit → `register()`, si OK → redirect, si error → mostrar mensaje (puede ser específico para email duplicado)
- Usar labels

### 19. Layout Protegido (`frontend/app/(app)/layout.tsx`)

- Server Component: llamar `getMe()` en server (fetch directo a backend)
- Si 401 → `redirect("/login")`
- Si 200 → pasar datos de usuario (serializados) a children vía props/context
- Alternativa: crear helper `getMeServerSide()` que hace el fetch

### 20. Contexto de Usuario (Opcional, `frontend/src/context/UserContext.tsx`)

- Provider `UserProvider` que recibe usuario inicial del server
- Hook `useUser()` para acceso en componentes cliente
- Opcional pero útil para condicionar UI según rol

### 21. Manejo de Errores Globales (`frontend/src/lib/api/errors.ts`)

- Helper para parsear errores de FastAPI: extrae `detail` (string o objeto con `code`/`message`)
- Reutilizable en todas las llamadas API

### 22. Actualización de Variables de Entorno

- Crear/actualizar `infra/env/backend.env` con: `JWT_SECRET_KEY`, `ACCESS_TOKEN_EXPIRE_MINUTES`, `AUTH_COOKIE_SECURE`, etc.

### 23. Actualización de Changelog

- Añadir entrada en `CHANGELOG.md` bajo `[Unreleased]` con todas las features añadidas

## Orden de Implementación Sugerido

1. Backend: config → database → security → models → repositories → services → schemas → router → deps → tests
2. Frontend: labels → cliente API → páginas login/registro → layout protegido → contexto (opcional)
3. Integración: conectar router en main, probar end-to-end