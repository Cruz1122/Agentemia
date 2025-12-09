/**
 * Utilidad para manejo y mapeo de errores del servidor a campos del formulario.
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */

/**
 * Estructura de error de validación de FastAPI/Pydantic.
 */
export interface ValidationErrorDetail {
  loc: (string | number)[];
  msg: string;
  type: string;
}

/**
 * Respuesta de error de FastAPI para validación (422).
 */
export interface ValidationErrorResponse {
  detail: ValidationErrorDetail[];
}

/**
 * Respuesta de error de FastAPI para errores de negocio (400, 401, etc.).
 */
export interface BusinessErrorResponse {
  detail: string;
}

/**
 * Mapeo de campos del backend a campos del frontend.
 */
const FIELD_MAPPING: Record<string, string> = {
  email: "email",
  password: "password",
  name: "firstName", // El backend recibe "name" pero en el frontend es firstName + lastName
};

/**
 * Mapea un error de validación del servidor a un campo específico del formulario.
 * 
 * @param errorDetail - Detalle del error de validación de Pydantic
 * @returns Nombre del campo del formulario o null si no se puede mapear
 */
function mapFieldToFormField(errorDetail: ValidationErrorDetail): string | null {
  const backendField = errorDetail.loc[errorDetail.loc.length - 1];
  
  if (typeof backendField === "string") {
    // Mapeo directo
    if (FIELD_MAPPING[backendField]) {
      return FIELD_MAPPING[backendField];
    }
    // Si el campo ya existe en el frontend, usarlo directamente
    return backendField;
  }
  
  return null;
}

/**
 * Parsea errores de validación (422) del servidor y los mapea a campos del formulario.
 * 
 * @param response - Respuesta HTTP con error de validación
 * @returns Objeto con errores mapeados por campo del formulario
 */
export async function parseValidationErrors(
  response: Response
): Promise<Record<string, string>> {
  try {
    const data: ValidationErrorResponse = await response.json();
    const fieldErrors: Record<string, string> = {};

    if (Array.isArray(data.detail)) {
      for (const error of data.detail) {
        const field = mapFieldToFormField(error);
        if (field) {
          // Si ya existe un error para este campo, concatenar mensajes
          if (fieldErrors[field]) {
            fieldErrors[field] += `, ${error.msg}`;
          } else {
            fieldErrors[field] = error.msg;
          }
        }
      }
    }

    return fieldErrors;
  } catch {
    return {};
  }
}

/**
 * Parsea errores de negocio (400, 401, etc.) y determina si deben mapearse a un campo específico.
 * 
 * @param data - Datos parseados de la respuesta JSON
 * @returns Objeto con el campo mapeado y su mensaje, o null si es un error general
 */
function parseBusinessErrorFromData(
  data: BusinessErrorResponse
): { field: string; message: string } | null {
  const detail = data.detail;

  if (typeof detail === "string") {
    // Errores comunes que deben mapearse a campos específicos
    if (detail.toLowerCase().includes("email") && detail.toLowerCase().includes("registrado")) {
      return { field: "email", message: detail };
    }
    if (detail.toLowerCase().includes("email") && detail.toLowerCase().includes("inválido")) {
      return { field: "email", message: detail };
    }
    if (detail.toLowerCase().includes("contraseña") || detail.toLowerCase().includes("password")) {
      return { field: "password", message: detail };
    }
  }

  return null;
}

/**
 * Parsea errores del servidor y los mapea a campos del formulario cuando es posible.
 * 
 * @param response - Respuesta HTTP con error
 * @returns Objeto con errores mapeados por campo y mensaje general si aplica
 */
export async function parseServerErrors(response: Response): Promise<{
  fieldErrors: Record<string, string>;
  generalError: string | null;
}> {
  const status = response.status;

  // Errores de validación (422)
  if (status === 422) {
    const fieldErrors = await parseValidationErrors(response);
    return { fieldErrors, generalError: null };
  }

  // Errores de negocio (400, 401, etc.)
  if (status === 400 || status === 401 || status === 403 || status === 404) {
    // Leer el JSON solo una vez
    try {
      const data: BusinessErrorResponse = await response.json();
      const businessError = parseBusinessErrorFromData(data);
      
      if (businessError) {
        return {
          fieldErrors: { [businessError.field]: businessError.message },
          generalError: null,
        };
      }
      
      // Si no se puede mapear a un campo, retornar como error general
      // SIEMPRE usar el detail del servidor si está disponible
      if (typeof data.detail === "string" && data.detail.trim()) {
        return {
          fieldErrors: {},
          generalError: data.detail,
        };
      }
      // Solo usar mensaje genérico si no hay detail
      return {
        fieldErrors: {},
        generalError: "Ocurrió un error. Por favor, intenta de nuevo.",
      };
    } catch {
      // Si no se puede parsear la respuesta, generar mensaje amigable según el código
      let friendlyMessage = "Ocurrió un error. Por favor, intenta de nuevo.";
      if (status === 404) {
        friendlyMessage = "No se encontró el recurso solicitado.";
      } else if (status === 400) {
        friendlyMessage = "La solicitud no es válida. Verifica los datos ingresados.";
      } else if (status === 401) {
        friendlyMessage = "No estás autenticado. Por favor, inicia sesión.";
      } else if (status === 403) {
        friendlyMessage = "No tienes permiso para realizar esta acción.";
      } else if (status >= 500) {
        friendlyMessage = "Error del servidor. Por favor, intenta más tarde.";
      }
      
      return {
        fieldErrors: {},
        generalError: friendlyMessage,
      };
    }
  }

  // Otros errores - generar mensajes amigables según el código
  let friendlyMessage = "Ocurrió un error. Por favor, intenta de nuevo.";
  if (status === 404) {
    friendlyMessage = "No se encontró el recurso solicitado.";
  } else if (status === 400) {
    friendlyMessage = "La solicitud no es válida. Verifica los datos ingresados.";
  } else if (status === 401) {
    friendlyMessage = "No estás autenticado. Por favor, inicia sesión.";
  } else if (status === 403) {
    friendlyMessage = "No tienes permiso para realizar esta acción.";
  } else if (status >= 500) {
    friendlyMessage = "Error del servidor. Por favor, intenta más tarde.";
  }
  
  return {
    fieldErrors: {},
    generalError: friendlyMessage,
  };
}

