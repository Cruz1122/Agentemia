/**
 * API client para cursos/materias.
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */

import { parseServerErrors } from "./errorHandler";
import { ApiError } from "./auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface CourseResponse {
  id: string;
  code: string;
  name: string;
  description: string;
  period: string;
  visibility: "public" | "private";
  created_by: string;
  invitation_code?: string | null;
  color?: string | null;
  icon?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CourseWithMembershipResponse {
  id: string;
  code: string;
  name: string;
  description: string;
  period: string;
  visibility: "public" | "private";
  created_by: string;
  created_by_name: string;  // Nombre del creador/administrador
  invitation_code?: string | null;
  color?: string | null;
  icon?: string | null;
  created_at: string;
  updated_at: string;
  // Datos de membresía
  role: "user" | "moderator" | "admin";
  status: "active" | "inactive";
}

export interface CourseCreateRequest {
  code: string;
  name: string;
  description?: string;
  period: string;
  visibility?: "public" | "private";
  invitation_code?: string | null;
  color?: string | null;
  icon?: string | null;
}

/**
 * Obtiene todas las materias del usuario autenticado.
 */
export async function getCourses(): Promise<CourseWithMembershipResponse[]> {
  const response = await fetch(`${API_BASE_URL}/courses/me`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al obtener las materias";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

/**
 * Obtiene los detalles de una materia específica.
 */
export async function getCourse(courseId: string): Promise<CourseResponse> {
  const response = await fetch(`${API_BASE_URL}/courses/${courseId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al obtener la materia";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

/**
 * Crea una nueva materia.
 */
export async function createCourse(data: CourseCreateRequest): Promise<CourseResponse> {
  const response = await fetch(`${API_BASE_URL}/courses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al crear la materia";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

