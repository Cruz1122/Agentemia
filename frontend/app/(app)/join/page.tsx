"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader2, CheckCircle2, XCircle, ArrowLeft } from "lucide-react";
import { joinCourse } from "@/lib/api/courses";
import { ApiError } from "@/lib/api/auth";
import { homeLabels } from "@/labels/home";
import { useToast } from "@/hooks/useToast";
import { getErrorMessage } from "@/utils/errorMessages";
import { Button } from "@/components/common/Button";

type JoinState = "loading" | "success" | "error" | "idle";

export default function JoinPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const [state, setState] = useState<JoinState>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [courseName, setCourseName] = useState<string>("");

  const code = searchParams.get("code");

  useEffect(() => {
    // Si hay código en la URL, procesar automáticamente
    if (code && state === "idle") {
      handleJoin(code);
    } else if (!code && state === "idle") {
      // Si no hay código, mostrar error
      setState("error");
      setErrorMessage("No se proporcionó un código de materia");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const handleJoin = async (courseCode: string) => {
    setState("loading");
    setErrorMessage("");

    try {
      const response = await joinCourse(courseCode);
      
      // Éxito
      setState("success");
      setCourseName(response.course.name);
      toast.success(response.message || "Te has unido exitosamente al curso");
      
      // Redirigir a home después de 2 segundos
      setTimeout(() => {
        router.push("/");
      }, 2000);
    } catch (err) {
      setState("error");
      
      // Manejar diferentes tipos de errores
      if (err instanceof ApiError) {
        const status = err.status;
        const message = err.message || homeLabels.joinModal.error.generic;
        
        if (status === 404) {
          setErrorMessage(homeLabels.joinModal.error.courseNotFound);
        } else if (status === 403) {
          setErrorMessage(homeLabels.joinModal.error.banned);
        } else if (status === 400) {
          // Error de validación - mostrar el mensaje del servidor si es útil
          if (message.includes("código") || message.includes("formato") || message.includes("requerido")) {
            setErrorMessage(message);
          } else {
            setErrorMessage(message || homeLabels.joinModal.error.invalidCode);
          }
        } else if (status !== undefined && status >= 500) {
          setErrorMessage(homeLabels.joinModal.error.generic);
        } else {
          setErrorMessage(message);
        }
      } else {
        setErrorMessage(homeLabels.joinModal.error.generic);
      }
    }
  };

  const handleRetry = () => {
    if (code) {
      setState("idle");
      handleJoin(code);
    }
  };

  const handleGoHome = () => {
    router.push("/");
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          {state === "loading" && (
            <div className="flex flex-col items-center gap-6 text-center">
              <Loader2 className="w-16 h-16 animate-spin text-primary" />
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                  Uniéndote a la materia...
                </h2>
                <p className="text-slate-600 dark:text-slate-400">
                  Procesando código: <span className="font-mono font-semibold">{code}</span>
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
                <p className="text-slate-600 dark:text-slate-400 mb-1">
                  Te has unido a la materia:
                </p>
                <p className="text-lg font-semibold text-primary">
                  {courseName}
                </p>
                <p className="text-sm text-slate-500 dark:text-text-secondary mt-4">
                  Redirigiendo a la página principal...
                </p>
              </div>
            </div>
          )}

          {state === "error" && (
            <div className="flex flex-col items-center gap-6 text-center">
              <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                <XCircle className="w-10 h-10 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                  Error al unirse
                </h2>
                <p className="text-slate-600 dark:text-slate-400 mb-6">
                  {errorMessage}
                </p>
                {code && (
                  <p className="text-sm text-slate-500 dark:text-text-secondary mb-6">
                    Código intentado: <span className="font-mono font-semibold">{code}</span>
                  </p>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full">
                {code && (
                  <Button
                    variant="primary"
                    onClick={handleRetry}
                    className="flex-1"
                  >
                    Reintentar
                  </Button>
                )}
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
          )}
        </div>
      </main>
    </div>
  );
}

