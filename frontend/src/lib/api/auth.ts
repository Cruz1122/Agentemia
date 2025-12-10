/**
 * API client para autenticación.
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */

import { parseServerErrors } from "./errorHandler";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface LoginRequest {
  email: string;
  password: string;
}

interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  profile_type: "student" | "teacher";
}

export interface UserResponse {
  id: string;
  email: string;
  name: string;
  profile_type: string;
  global_role: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Alias para compatibilidad
export type User = UserResponse;

/**
 * Error personalizado que incluye información de errores de campos.
 */
export class ApiError extends Error {
  fieldErrors?: Record<string, string>;
  generalError?: string;
  status?: number;

  constructor(message: string, fieldErrors?: Record<string, string>, status?: number) {
    super(message);
    this.name = "ApiError";
    this.fieldErrors = fieldErrors;
    this.generalError = message;
    this.status = status;
  }
}

export async function login(data: LoginRequest): Promise<UserResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al iniciar sesión";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

export async function register(data: RegisterRequest): Promise<UserResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al registrar";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}

export async function logout(): Promise<void> {
  await fetch(`${API_BASE_URL}/auth/logout`, {
    method: "POST",
    credentials: "include",
  });
}

/**
 * Obtiene la información del usuario autenticado.
 */
export async function getMe(): Promise<UserResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  if (!response.ok) {
    const { fieldErrors, generalError } = await parseServerErrors(response);
    const errorMessage = generalError || "Error al obtener la información del usuario";
    const error = new ApiError(errorMessage, fieldErrors, response.status);
    throw error;
  }

  return response.json();
}
