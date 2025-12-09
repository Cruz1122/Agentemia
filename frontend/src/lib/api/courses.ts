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
  invitation_token?: string | null;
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
  invitation_token?: string | null;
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

export interface CourseJoinRequest {
  code: string;
}

export interface CourseMembershipResponse {
  id: string;
  user_id: string;
  course_id: string;
  role: "user" | "moderator" | "admin";
  status: "active" | "inactive";
  created_at?: string | null;
  updated_at?: string | null;
}

export interface CourseJoinResponse {
  course: CourseResponse;
  membership: CourseMembershipResponse;
  message: string;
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

export interface CourseMemberCounts {
  admin: number;
  moderator: number;
  user: number;
}

export interface CourseSummaryResponse {
  name: string;
  description: string;
  period: string;
  visibility: "public" | "private";
  user_role: "user" | "moderator" | "admin";
  member_counts: CourseMemberCounts | null;
}

/**
 * Obtiene un resumen de una materia con información básica y rol del usuario.
 */
export async function getCourseSummary(courseId: string): Promise<CourseSummaryResponse> {
  const response = await fetch(`${API_BASE_URL}/courses/${courseId}/summary`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al obtener el resumen de la materia";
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

/**
 * Permite a un usuario unirse a un curso usando su código.
 */
export async function joinCourse(code: string): Promise<CourseJoinResponse> {
  const response = await fetch(`${API_BASE_URL}/courses/join`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ code }),
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    // Siempre usar el mensaje del servidor si está disponible
    const errorMessage = generalError || "Error al unirse al curso";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

export interface CourseInvitationLinkResponse {
  invitation_link: string;
}

export interface CourseInvitationInfoResponse {
  name: string;
  description: string;
  period: string;
}

/**
 * Genera un enlace de invitación para un curso privado.
 */
export async function generateInvitationLink(
  courseId: string
): Promise<CourseInvitationLinkResponse> {
  const response = await fetch(`${API_BASE_URL}/courses/${courseId}/invitation-link`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al generar el enlace de invitación";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

/**
 * Permite a un usuario unirse a un curso usando un enlace de invitación.
 */
export async function joinCourseByLink(token: string): Promise<CourseJoinResponse> {
  const response = await fetch(`${API_BASE_URL}/courses/join-by-link`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ token }),
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al unirse al curso";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

/**
 * Obtiene información básica de un curso desde un enlace de invitación (público).
 */
export async function getInvitationInfo(
  token: string
): Promise<CourseInvitationInfoResponse> {
  const response = await fetch(`${API_BASE_URL}/courses/join/invite/${token}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al obtener la información del curso";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

