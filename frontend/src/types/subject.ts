/**
 * Types for Subject-related entities
 */

export type SubjectStatus = "active" | "pending" | "delayed";

export type SubjectRole = "student" | "listener" | "assistant";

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

export interface Subject {
  id: string;
  name: string;
  code: string;
  role: SubjectRole;
  status: SubjectStatus;
  professor: string;
  progress: number; // 0-100
  nextEvent?: NextEvent;
  periodId: string;
  description?: string;
  isPublic: boolean;
  invitationCode?: string;
  color?: string;
  icon?: string;
}

export type SubjectMembershipRole = "user" | "moderator" | "admin";

export interface SubjectFormData {
  name: string;
  code: string;
  periodId: string;
  description?: string;
  isPublic: boolean;
  invitationCode?: string;
  color?: string;
  icon?: string;
}

