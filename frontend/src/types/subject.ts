/**
 * Types for Subject-related entities
 */

export type SubjectStatus = "active" | "pending" | "delayed";

export type SubjectRole = "student" | "listener" | "assistant";

// Roles de membresía alineados con el backend
export type SubjectMembershipRole = "user" | "moderator" | "admin";

export interface Period {
  id: string;
  label: string;
  year: number;
  semester?: number;
  isAnnual?: boolean;
}

export interface NextEvent {
  type: "exam" | "assignment" | "lab" | "oral" | "warning" | "event";
  title: string;
  date: string;
  time?: string;
}

/**
 * Subject/Course con datos del backend más campos calculados del frontend
 */
export interface Subject {
  // Campos del backend (Course)
  id: string;
  code: string;
  name: string;
  description: string;
  period: string; // En el backend es string, no periodId
  visibility: "public" | "private";
  created_by: string;
  invitation_code?: string | null;
  color?: string | null;
  icon?: string | null;
  created_at: string;
  updated_at: string;
  // Datos de membresía del backend
  role: SubjectMembershipRole;
  status: "active" | "inactive";
  // Campos calculados/agregados del frontend (no vienen del backend)
  professor?: string;
  progress?: number; // 0-100
  nextEvent?: NextEvent;
  // Campos legacy para compatibilidad con UI existente
  periodId?: string;
  isPublic?: boolean;
  invitationCode?: string;
  invitationToken?: string | null;
}

/**
 * Datos para crear/editar una materia
 */
export interface SubjectFormData {
  name: string;
  code: string;
  periodId: string; // En el form usamos periodId, luego se mapea a period
  description?: string;
  isPublic: boolean; // En el form usamos isPublic, luego se mapea a visibility
  invitationCode?: string;
  color?: string;
  icon?: string;
}

