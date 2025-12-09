/**
 * Helper para parsear errores de la API de FastAPI.
 * Author: Camilo Cruz
 * Version: 0.1.0
 */

export interface ApiError {
  code?: string;
  message: string;
}

/**
 * Parsea el error de una respuesta de FastAPI.
 * @param response - Respuesta de fetch
 * @returns Error parseado con código y mensaje
 */
export async function parseApiError(response: Response): Promise<ApiError> {
  try {
    const data = await response.json();
    const detail = data.detail;

    // Si detail es un string simple
    if (typeof detail === "string") {
      return { message: detail };
    }

    // Si detail es un objeto con code y message
    if (typeof detail === "object" && detail !== null) {
      return {
        code: detail.code,
        message: detail.message || detail.detail || "Error desconocido",
      };
    }

    return { message: "Error desconocido" };
  } catch {
    // Si no se puede parsear JSON, usar el texto del status
    return {
      message: `Error ${response.status}: ${response.statusText}`,
    };
  }
}

/**
 * Lanza un error con el formato estándar de la API.
 * @param response - Respuesta de fetch
 * @throws Error con código y mensaje
 */
export async function throwApiError(response: Response): Promise<never> {
  const error = await parseApiError(response);
  const apiError = new Error(error.message) as Error & ApiError;
  apiError.code = error.code;
  throw apiError;
}

