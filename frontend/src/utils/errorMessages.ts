/**
 * Utilidades para convertir errores técnicos a mensajes en lenguaje natural.
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */

import { ApiError } from "@/lib/api/auth";

/**
 * Convierte errores técnicos a mensajes en lenguaje natural para el usuario.
 * 
 * @param error - Error capturado (puede ser Error, ApiError, o desconocido)
 * @param defaultMessage - Mensaje por defecto si no se puede determinar el error
 * @returns Mensaje en lenguaje natural
 */
export function getErrorMessage(
  error: unknown,
  defaultMessage: string = "Ha ocurrido un error. Por favor, intenta de nuevo."
): string {
  // Error de red (failed to fetch, network error, etc.)
  if (error instanceof TypeError && error.message.includes("fetch")) {
    return "Error de conexión. Verifica tu conexión a internet e intenta de nuevo.";
  }

  if (error instanceof Error) {
    const message = error.message.toLowerCase();

    // Errores de red comunes
    if (
      message.includes("failed to fetch") ||
      message.includes("networkerror") ||
      message.includes("network error") ||
      message.includes("fetch failed")
    ) {
      return "Error de conexión. Verifica tu conexión a internet e intenta de nuevo.";
    }

    // Error de servidor
    if (
      message.includes("500") ||
      message.includes("internal server error") ||
      message.includes("server error")
    ) {
      return "Error en el servidor. Por favor, intenta más tarde.";
    }

    // Error de timeout
    if (message.includes("timeout") || message.includes("timed out")) {
      return "La solicitud tardó demasiado. Por favor, intenta de nuevo.";
    }

    // Si es un ApiError, usar su mensaje general o de campo
    if (error instanceof ApiError) {
      if (error.generalError) {
        return error.generalError;
      }
      if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
        // Retornar el primer error de campo
        return Object.values(error.fieldErrors)[0];
      }
    }

    // Si el mensaje ya es legible, usarlo directamente
    if (error.message && !error.message.includes("Error") && !error.message.match(/^\d+$/)) {
      return error.message;
    }
  }

  return defaultMessage;
}

/**
 * Extrae el mensaje de error de un ApiError, priorizando generalError sobre fieldErrors.
 * 
 * @param error - ApiError del que extraer el mensaje
 * @param defaultMessage - Mensaje por defecto si no hay errores
 * @returns Mensaje de error
 */
export function getApiErrorMessage(
  error: ApiError,
  defaultMessage: string = "Ha ocurrido un error. Por favor, intenta de nuevo."
): string {
  if (error.generalError) {
    return error.generalError;
  }

  if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
    // Si hay múltiples errores de campo, retornar el primero
    return Object.values(error.fieldErrors)[0];
  }

  return defaultMessage;
}

