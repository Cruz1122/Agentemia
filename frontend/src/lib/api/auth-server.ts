/**
 * Cliente de API para autenticación en el servidor (SSR).
 * Author: Camilo Cruz
 * Version: 0.1.0
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { User } from "./auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/**
 * Obtiene la información del usuario actual en el servidor.
 * @returns Usuario o null si no está autenticado
 */
export async function getMeServerSide(): Promise<User | null> {
  const cookieStore = await cookies();
  const authToken = cookieStore.get("auth_token");

  if (!authToken) {
    return null;
  }

  try {
    // En el servidor, necesitamos pasar todas las cookies para mantener la sesión
    const allCookies = cookieStore.getAll();
    const cookieHeader = allCookies.map((c) => `${c.name}=${c.value}`).join("; ");

    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: "GET",
      headers: {
        Cookie: cookieHeader,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch {
    return null;
  }
}

/**
 * Obtiene el usuario actual o redirige a login si no está autenticado.
 * @returns Usuario autenticado
 */
export async function requireAuth(): Promise<User> {
  const user = await getMeServerSide();
  if (!user) {
    redirect("/login");
  }
  return user;
}

