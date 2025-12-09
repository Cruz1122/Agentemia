# Convenciones de Agentemia

## Propósito
Guía rápida para mantener consistencia en backend y frontend: patrones, labels, componentes, comentarios y changelog.

## Estructura y capas
- Backend: routers en `backend/app/api`, lógica en `services`, acceso a datos en `repositories`, modelos en `models`, utilidades en `utils`, configuración en `core`.
- Frontend: páginas en `frontend/app`, componentes compartidos en `frontend/src/components/common`, componentes de feature en su carpeta, utilidades/hooks en `frontend/src/lib` (cuando se agreguen), estilos globales en `frontend/src/styles`.
- No mezclar responsabilidades entre capas ni poner lógica de negocio en componentes de presentación.

## Patrones de diseño
- Evalúa uso de Factory/Strategy para ramificaciones por tipo, Adapter para integraciones externas, y separa DTOs/modelos compartidos.
- Extrae lógica repetida a servicios/helpers antes de crear nuevos componentes.

## Labels y literales
- Prohibido usar literales de texto en JSX o UI directa: usa labels centralizados.
- Ruta base frontend: `frontend/src/labels`. Agrupa por dominio (ej. `common`, `plan`, `materia`) y exporta un índice para acceso tipado.
- Backend: mensajes/constantes por dominio en `backend/app/<feature>/constants.py` o `backend/app/core/constants.py` si es transversal.

## Componentes UI
- Antes de crear un componente, verifica si existe en `frontend/src/components/common` o en la carpeta del feature.
- Si creas uno nuevo, usa prefijo `AG` (ej. `AGButton`) y ubícalo en la carpeta correcta.
- Mantén componentes sin lógica de negocio; extrae hooks/helpers cuando aplique.

## Comentarios y docstrings
- Documenta cada clase con docstring/comentario de bloque que incluya autor y versión vigente del proyecto (según `CHANGELOG.md`). No reemplaces autores existentes.
- Evita comentarios triviales; solo explica decisiones no obvias.
- Plantillas:
  - Python:
    ```
    """Servicio para X.

    Author: @Cruz1122
    Version: 0.1.0
    """
    ```
  - TypeScript/JavaScript:
    ```
    /**
     * Describe el propósito del componente/servicio.
     * Author: Camilo Cruz
     * Version: 0.1.0
     */
    ```
  - Actualiza la versión cuando cambie en `CHANGELOG.md`.

## Changelog
- Cada cambio que vaya a commit debe añadir entrada en `CHANGELOG.md` bajo `[Unreleased]`, con sección `Added/Changed/Fixed` según corresponda.

## Buenas prácticas adicionales
- Tipado estricto: TypeScript con props y helpers tipados; Python con anotaciones en interfaces públicas.
- Manejo de errores: en backend, captura y traduce a respuestas controladas; en frontend, muestra mensajes provenientes de labels.
- Evita duplicar constantes de rutas/endpoints; centraliza en archivos dedicados.
- Tests al añadir lógica no trivial; usa carpetas de tests por capa.
- Accesibilidad: añade `aria`/labels cuando aplique en componentes UI.

## Sistema de Notificaciones Toast
- Usa el sistema de toasts para feedback inmediato al usuario en operaciones asíncronas.
- Importa el hook: `import { useToast } from "@/hooks/useToast"`
- Usa los métodos disponibles: `toast.success()`, `toast.error()`, `toast.warning()`, `toast.info()`
- Para errores técnicos, usa el helper `getErrorMessage()` de `@/utils/errorMessages` para convertir errores técnicos (ej: "failed to fetch") a mensajes en lenguaje natural.
- Ejemplo de uso:
  ```typescript
  const toast = useToast();
  
  try {
    await createCourse(data);
    toast.success("Materia creada exitosamente");
  } catch (err) {
    const errorMessage = getErrorMessage(err, "Error al crear la materia");
    toast.error(errorMessage);
  }
  ```
- Los toasts se muestran automáticamente en la esquina superior derecha con animaciones suaves.
- No uses toasts para errores de validación de formularios (usa los mensajes de error del campo), solo para errores de servidor o operaciones exitosas.

## Checklist rápido antes de commit/PR
- [ ] Sin literales de texto en UI: labels usados.
- [ ] Reutilicé componentes existentes o creé uno `AG*` si faltaba.
- [ ] Docstrings de clases con autor y versión actual.
- [ ] Changelog actualizado en `[Unreleased]`.
- [ ] Estructura de carpetas y capas respetada.


