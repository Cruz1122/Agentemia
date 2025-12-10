/**
 * API client para cursos.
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
 * Obtiene todos los cursos del usuario autenticado.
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
    const errorMessage = generalError || "Error al obtener los cursos";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

/**
 * Obtiene los detalles de un curso específico.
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
    const errorMessage = generalError || "Error al obtener el curso";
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

export interface CourseProfessorResponse {
  name: string;
  email: string;
}

export interface CourseSummaryResponse {
  name: string;
  description: string;
  period: string;
  visibility: "public" | "private";
  user_role: "user" | "moderator" | "admin";
  objectives?: string | null;
  professors: CourseProfessorResponse[];
  member_counts: CourseMemberCounts | null;
}

/**
 * Obtiene un resumen de un curso con información básica y rol del usuario.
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
    const errorMessage = generalError || "Error al obtener el resumen del curso";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

/**
 * Crea un nuevo curso.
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
    const errorMessage = generalError || "Error al crear el curso";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

/**
 * Actualiza un curso existente.
 */
export async function updateCourse(
  courseId: string,
  data: CourseCreateRequest
): Promise<CourseResponse> {
  const response = await fetch(`${API_BASE_URL}/courses/${courseId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al actualizar el curso";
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

export interface CourseMemberResponse {
  user_id: string;
  name: string;
  email: string;  // Puede estar enmascarado según permisos
  role: "user" | "moderator" | "admin";
  status: "active" | "inactive";
  joined_at: string | null;
}

export interface CourseMembersResponse {
  members: CourseMemberResponse[];
}

/**
 * Obtiene la lista de miembros de un curso.
 */
export async function getCourseMembers(courseId: string): Promise<CourseMemberResponse[]> {
  const response = await fetch(`${API_BASE_URL}/courses/${courseId}/members`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al obtener los miembros del curso";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  const data: CourseMembersResponse = await response.json();
  return data.members;
}

export interface MemberUpdateResponse {
  message: string;
  membership: CourseMembershipResponse;
}

/**
 * Actualiza el rol de un miembro del curso.
 */
export async function updateMemberRole(
  courseId: string,
  userId: string,
  role: "user" | "moderator" | "admin"
): Promise<MemberUpdateResponse> {
  const response = await fetch(`${API_BASE_URL}/courses/${courseId}/members/${userId}/role`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ role }),
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al actualizar el rol del miembro";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

/**
 * Actualiza el status de un miembro del curso (vetar/reactivar).
 */
export async function updateMemberStatus(
  courseId: string,
  userId: string,
  status: "active" | "inactive"
): Promise<MemberUpdateResponse> {
  const response = await fetch(`${API_BASE_URL}/courses/${courseId}/members/${userId}/status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al actualizar el status del miembro";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

/**
 * Elimina la membresía de un miembro del curso (expulsar).
 */
export async function deleteMember(
  courseId: string,
  userId: string
): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE_URL}/courses/${courseId}/members/${userId}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al expulsar al miembro";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

/**
 * Elimina un curso completamente (solo admin).
 */
export async function deleteCourse(courseId: string): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE_URL}/courses/${courseId}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al eliminar el curso";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

/**
 * Permite que un usuario abandone su propio curso.
 * Si es admin creador, transfiere la propiedad automáticamente.
 */
export interface LeaveCourseResponse {
  message: string;
  ownership_transferred: boolean;
  new_owner_id?: string;
}

export async function leaveCourse(courseId: string): Promise<LeaveCourseResponse> {
  const response = await fetch(`${API_BASE_URL}/courses/${courseId}/leave`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al abandonar el curso";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

