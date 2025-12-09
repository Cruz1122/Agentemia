"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, CheckCircle2, XCircle, ArrowLeft, LogIn } from "lucide-react";
import { getInvitationInfo, joinCourseByLink } from "@/lib/api/courses";
import { ApiError } from "@/lib/api/auth";
import { Button } from "@/components/common/Button";
import { useToast } from "@/hooks/useToast";
import Link from "next/link";

type PageState = "loading" | "info" | "joining" | "success" | "error";

interface CourseInfo {
  name: string;
  description: string;
  period: string;
}

export default function JoinByInvitePage() {
  const params = useParams();
  const router = useRouter();
  const toast = useToast();
  const token = params.token as string;
  
  const [state, setState] = useState<PageState>("loading");
  const [courseInfo, setCourseInfo] = useState<CourseInfo | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  // Verificar si el usuario está autenticado
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        });
        setIsAuthenticated(response.ok);
      } catch {
        setIsAuthenticated(false);
      }
    };
    checkAuth();
  }, []);

  // Verificar si hay un redirect en la URL (después de login) y unirse automáticamente
  useEffect(() => {
    // Solo unirse automáticamente si venimos de un login
    const urlParams = new URLSearchParams(window.location.search);
    const fromLogin = urlParams.get("from") === "login";
    
    if (isAuthenticated && courseInfo && state === "info" && fromLogin) {
      // Pequeño delay para asegurar que la sesión esté establecida
      const timer = setTimeout(() => {
        handleJoin();
      }, 500);
      
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, courseInfo, state]);

  // Cargar información del curso
  useEffect(() => {
    if (token && state === "loading") {
      loadCourseInfo();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, state]);

  const loadCourseInfo = async () => {
    try {
      const info = await getInvitationInfo(token);
      setCourseInfo(info);
      setState("info");
    } catch (err) {
      setState("error");
      if (err instanceof ApiError) {
        const status = err.status;
        if (status === 400 || status === 404) {
          setErrorMessage(
            err.generalError || "El enlace de invitación no es válido o ha expirado"
          );
        } else if (status !== undefined && status >= 500) {
          setErrorMessage("Error del servidor. Por favor, intenta más tarde.");
        } else {
          setErrorMessage(err.generalError || "Error al cargar la información del curso");
        }
      } else {
        setErrorMessage("Error al cargar la información del curso");
      }
    }
  };

  const handleJoin = async () => {
    // Verificar autenticación nuevamente antes de unirse
    if (!isAuthenticated) {
      try {
        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        });
        
        if (!response.ok) {
          // Redirigir a login con el token en la URL para volver después
          router.push(`/login?redirect=/join/invite/${token}`);
          return;
        }
        
        // Actualizar estado de autenticación
        setIsAuthenticated(true);
      } catch {
        router.push(`/login?redirect=/join/invite/${token}`);
        return;
      }
    }

    // Evitar múltiples llamadas simultáneas
    if (state === "joining" || state === "success") {
      return;
    }

    setState("joining");
    setErrorMessage("");

    try {
      const response = await joinCourseByLink(token);
      
      // Éxito
      setState("success");
      toast.success(response.message || "Te has unido exitosamente al curso");
      
      // Redirigir a home después de 2 segundos
      setTimeout(() => {
        router.push("/");
      }, 2000);
    } catch (err) {
      setState("error");
      
      if (err instanceof ApiError) {
        const status = err.status;
        const message = err.generalError || err.message;
        
        if (status === 404) {
          setErrorMessage("No se encontró la materia. Puede que haya sido eliminada.");
        } else if (status === 403) {
          setErrorMessage(message || "No tienes permiso para unirte a esta materia.");
        } else if (status === 400) {
          setErrorMessage(message || "Error al unirse al curso");
        } else if (status !== undefined && status >= 500) {
          setErrorMessage("Error del servidor. Por favor, intenta más tarde.");
        } else {
          setErrorMessage(message || "Error al unirse al curso");
        }
      } else {
        setErrorMessage("Error al unirse al curso");
      }
    }
  };

  const handleGoHome = () => {
    router.push("/");
  };

  const handleRetry = () => {
    if (token) {
      setState("loading");
      loadCourseInfo();
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-900">
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          {state === "loading" && (
            <div className="flex flex-col items-center gap-6 text-center">
              <Loader2 className="w-16 h-16 animate-spin text-primary" />
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                  Cargando información...
                </h2>
                <p className="text-slate-600 dark:text-slate-400">
                  Verificando enlace de invitación
                </p>
              </div>
            </div>
          )}

          {state === "info" && courseInfo && (
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6 space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                  Invitación a materia
                </h2>
                <p className="text-sm text-slate-500 dark:text-text-secondary">
                  Has sido invitado a unirte a esta materia
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-text-secondary">
                    Nombre de la materia
                  </label>
                  <p className="text-lg font-semibold text-slate-900 dark:text-white mt-1">
                    {courseInfo.name}
                  </p>
                </div>

                {courseInfo.description && (
                  <div>
                    <label className="text-sm font-medium text-slate-500 dark:text-text-secondary">
                      Descripción
                    </label>
                    <p className="text-slate-700 dark:text-slate-300 mt-1">
                      {courseInfo.description}
                    </p>
                  </div>
                )}

                <div>
                  <label className="text-sm font-medium text-slate-500 dark:text-text-secondary">
                    Período
                  </label>
                  <p className="text-slate-700 dark:text-slate-300 mt-1">
                    {courseInfo.period}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-border-dark">
                {isAuthenticated ? (
                  <Button
                    variant="primary"
                    onClick={handleJoin}
                    className="w-full"
                  >
                    Unirme a la materia
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-slate-600 dark:text-slate-400 text-center">
                      Debes iniciar sesión para unirte a esta materia
                    </p>
                    <Link href={`/login?redirect=/join/invite/${token}`}>
                      <Button
                        variant="primary"
                        className="w-full flex items-center justify-center gap-2 mt-4"
                      >
                        <LogIn className="w-4 h-4" />
                        Iniciar sesión
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}

          {state === "joining" && (
            <div className="flex flex-col items-center gap-6 text-center">
              <Loader2 className="w-16 h-16 animate-spin text-primary" />
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                  Uniéndote a la materia...
                </h2>
                <p className="text-slate-600 dark:text-slate-400">
                  Por favor espera
                </p>
              </div>
            </div>
          )}

          {state === "success" && (
            <div className="flex flex-col items-center gap-6 text-center">
              <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                  ¡Unión exitosa!
                </h2>
                <p className="text-slate-600 dark:text-slate-400 mb-4">
                  Te has unido exitosamente a la materia
                </p>
                <p className="text-sm text-slate-500 dark:text-text-secondary">
                  Redirigiendo a la página principal...
                </p>
              </div>
            </div>
          )}

          {state === "error" && (
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6">
              <div className="flex flex-col items-center gap-6 text-center">
                <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                  <XCircle className="w-10 h-10 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                    Error
                  </h2>
                  <p className="text-slate-600 dark:text-slate-400 mb-6">
                    {errorMessage}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full">
                  <Button
                    variant="primary"
                    onClick={handleRetry}
                    className="flex-1"
                  >
                    Reintentar
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={handleGoHome}
                    className="flex-1 flex items-center justify-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Volver al inicio
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

