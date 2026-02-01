# Changelog

Todos los cambios relevantes de este proyecto serán documentados en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
y este proyecto sigue [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed - 2025-12-10
- Migrados todos los modelos de dominio de `@dataclass` a `BaseModel` de Pydantic para mejorar la validación de datos y mantener consistencia en el proyecto.
- Actualizados modelos: `User`, `Course`, `CourseMembership`, `Material`, `TopicDoc`, `UnitDoc`, y `PIAAParsedPayload` para usar Pydantic.
- Mantenida compatibilidad con repositorios existentes mediante métodos `from_dict()` y `to_dict()` que ahora usan `model_validate()` y `model_dump()` internamente.
- Implementada conversión automática de `_id` (ObjectId) a `id` (str) en los modelos para integración con MongoDB.

### Added - 2025-12-10
- Añadido un endpoint para actualizar cursos existentes, permitiendo a administradores y moderadores modificar detalles del curso.
- Integrada la funcionalidad de edición de cursos en el frontend para que los usuarios puedan modificar la información del curso de manera sencilla.
- Mejorados los componentes de la interfaz para soportar tematización dinámica según el color del curso, logrando mayor coherencia visual en la aplicación.
- Actualizados diversos componentes para reflejar las nuevas características de actualización de cursos, incluyendo manejo de errores y retroalimentación al usuario.
- Refactorizados estilos y layouts para garantizar una experiencia de usuario consistente al gestionar cursos.
- Añadido un endpoint para eliminar cursos, permitiendo solo a administradores remover cursos completamente.
- Implementada una funcionalidad para que los usuarios puedan salir de los cursos, con transferencia automática de la titularidad al siguiente miembro activo si el creador/admin deja el curso.
- Actualizado el servicio de cursos para manejar la transferencia de titularidad y la selección de candidatos para el nuevo propietario.
- Mejorada la API del frontend para soportar la eliminación y salida de cursos, brindando mejor experiencia al usuario con manejo de errores apropiado.
- Refactorizados los componentes de UI para integrar las nuevas funciones y proveer retroalimentación al usuario durante las acciones de gestión de cursos.

### Added - 2025-12-09
- Nuevos scripts para build y lint del frontend en package.json
- Integrado nuevo router de cursos en backend FastAPI para gestión avanzada de materias
- Implementados índices de base de datos para cursos y membresías de cursos
- Modelos y repositorios de cursos y membresías añadidos para mejorar el acceso a datos
- Añadidos endpoints para unirse a cursos mediante código y enlace de invitación, con validación y manejo de errores.
- Nuevos esquemas para solicitudes y respuestas de unión a cursos, incluyendo generación de enlaces de invitación.
- Modelo de curso mejorado para soportar tokens de invitación y repositorios actualizados para búsquedas por código de invitación.
- Componentes de frontend actualizados para incluir modales de unión a cursos y mejorar el feedback al usuario con mensajes de éxito y error.
- Añadido un nuevo endpoint para obtener resúmenes de cursos, incluyendo información básica del curso y el rol del usuario.
- Nuevos esquemas CourseSummaryResponse y CourseMemberCounts incorporados para estructurar los datos de la respuesta.
- Servicio de membresía de cursos ampliado para proveer conteo de miembros según el rol y brindar más información sobre los cursos. 
- API del frontend actualizada para consumir los resúmenes de cursos y así mejorar la experiencia del usuario con información detallada.

### Changed - 2025-12-09
- Frontend actualizado para soportar creación, listado y manejo de errores de materias con toasts para feedback al usuario
- Mejorada la UI con estados de carga y mensajes de error para mejor experiencia de usuario
- Refactorización del manejo de materias para alinearse con la estructura de datos del backend y validación de código/color de curso
- Refactorización del código existente para integrar las nuevas funcionalidades y asegurar mejor experiencia de usuario.

### Added - 2025-12-08
- Sistema completo de autenticación con JWT en cookies HttpOnly
- Nuevas dependencias: lucide-react y zod para mejorar componentes UI y validación
- Backend:
  - Configuración con pydantic-settings para variables de entorno
  - Conexión MongoDB con inicialización de índices
  - Módulo de seguridad con Argon2id para hash de contraseñas y JWT con python-jose
  - Modelos de dominio: User y CourseMembership
  - Repositorios: user_repository y course_membership_repository
  - Servicio de autenticación con register y authenticate
  - Router de auth con endpoints: /auth/register, /auth/login, /auth/logout, /auth/me
  - Dependencias de seguridad: get_current_user, require_global_role
  - Dependencias de cursos: get_course_membership, require_course_role
  - Tests de integración para flujos de autenticación
- Frontend:
  - Labels de autenticación en `frontend/src/labels/auth.ts`
  - Cliente de API para autenticación (`frontend/src/lib/api/auth.ts`)
  - Helper de manejo de errores de API (`frontend/src/lib/api/errors.ts`)
  - Páginas de login y registro con formularios HTML básicos
  - Layout protegido para rutas de aplicación con protección SSR
  - Contexto de usuario (UserContext) para acceso global al usuario autenticado
  - Helper de autenticación en servidor (`frontend/src/lib/api/auth-server.ts`)
  - Integrate home labels for improved localization across components
    - Added homeLabels to the project for consistent text across the Home, AddSubjectCard, EmptyState, and SubjectCard components
    - Updated placeholder texts, titles, and button labels to utilize the new localization structure, enhancing the user experience and maintainability
- Convenciones del proyecto documentadas en `docs/conventions.md`.
- Carpeta base de labels en `frontend/src/labels` con uso en `frontend/app/page.tsx`.

### Changed - 2025-12-08
- CORS configurado en el backend FastAPI para permitir solicitudes desde orígenes permitidos
- Páginas de login y registro ahora con formulario de varios pasos, mejor manejo de errores e interfaz más amigable
- Configuración de Tailwind CSS actualizada para mejorar el theming y el diseño responsivo
- Actualizando lib de .gitignore, de manera que no se incluya la carpeta lib de la raíz en el repositorio, pero sí la del frontend

### Removed - 2025-12-08
- Eliminado el documento obsoleto del plan de implementación de autenticación

### Added - 2025-12-07
- Estructura inicial del monorepo
- Configuración de Docker Compose para desarrollo
- Backend FastAPI con estructura modular
- Frontend Next.js 16 con Tailwind CSS
- Sistema de versionado semántico


