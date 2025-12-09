"use client";

import { useState, useEffect, useRef } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";
import { homeLabels } from "@/labels/home";
import { joinCourse } from "@/lib/api/courses";
import { ApiError } from "@/lib/api/auth";

interface JoinCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (coursePeriod?: string) => void;
  initialCode?: string;
}

type JoinState = "idle" | "loading" | "success" | "error";

export function JoinCourseModal({
  isOpen,
  onClose,
  onSuccess,
  initialCode = "",
}: Readonly<JoinCourseModalProps>) {
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", "", "", ""]);
  const [state, setState] = useState<JoinState>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const labels = homeLabels.joinModal;

  // Resetear estado cuando se abre el modal
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    // Usar un pequeño delay para evitar llamadas síncronas de setState
    const timer = setTimeout(() => {
      if (initialCode) {
        // Parsear código inicial (formato XXXX-XXXX o XXXXXXXX)
        const normalized = initialCode.replace(/\s|-/g, "").toUpperCase().slice(0, 8);
        const newDigits = Array.from({ length: 8 }, (_, i) => normalized[i] || "");
        setDigits(newDigits);
      } else {
        setDigits(["", "", "", "", "", "", "", ""]);
      }
      setState("idle");
      setErrorMessage("");
      // Focus en el primer input después de un pequeño delay
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    }, 0);

    return () => clearTimeout(timer);
  }, [isOpen, initialCode]);

  // Obtener código completo como string
  const getCode = (): string => {
    return digits.join("");
  };

  // Validar formato básico del código de invitación
  const validateCodeFormat = (): boolean => {
    const code = getCode();
    return code.length === 8 && /^[A-Z0-9]{8}$/.test(code);
  };

  // Manejar cambio en un dígito individual
  const handleDigitChange = (index: number, value: string) => {
    // Solo permitir un carácter alfanumérico
    const char = value.slice(-1).toUpperCase();
    if (char && !/^[A-Z0-9]$/.test(char)) {
      return;
    }

    const newDigits = [...digits];
    newDigits[index] = char;
    setDigits(newDigits);

    // Limpiar error si hay
    if (state === "error") {
      setState("idle");
      setErrorMessage("");
    }

    // Auto-avanzar al siguiente input si se ingresó un carácter
    if (char && index < 7) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Manejar teclas especiales
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Backspace: borrar y retroceder
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    // Flecha izquierda: retroceder
    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
        // Flecha derecha: avanzar
        if (e.key === "ArrowRight" && index < 7) {
          inputRefs.current[index + 1]?.focus();
        }
    // Delete: borrar el carácter actual
    if (e.key === "Delete") {
      const newDigits = [...digits];
      newDigits[index] = "";
      setDigits(newDigits);
    }
  };

      // Manejar pegar
      const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text");
        const normalized = pastedData.replace(/\s|-/g, "").toUpperCase().slice(0, 8);
        
        if (normalized.length > 0 && /^[A-Z0-9]+$/.test(normalized)) {
          const newDigits = Array.from({ length: 8 }, (_, i) => normalized[i] || "");
          setDigits(newDigits);
          
          // Focus en el siguiente input disponible o el último
          const nextIndex = Math.min(normalized.length, 7);
          inputRefs.current[nextIndex]?.focus();
          
          if (state === "error") {
            setState("idle");
            setErrorMessage("");
          }
        }
      };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validación básica de formato
    if (!validateCodeFormat()) {
      setState("error");
      setErrorMessage(labels.error.invalidCode);
      // Focus en el primer input vacío
      const firstEmptyIndex = digits.findIndex((d) => !d);
      if (firstEmptyIndex !== -1) {
        inputRefs.current[firstEmptyIndex]?.focus();
      } else {
        inputRefs.current[0]?.focus();
      }
      return;
    }

    setState("loading");
    setErrorMessage("");

    try {
      // Formatear código como XXXX-XXXX
      const code = getCode();
      const formattedCode = `${code.slice(0, 4)}-${code.slice(4)}`;
      
      const response = await joinCourse(formattedCode);
      
      // Éxito - mostrar estado de éxito en el modal
      setState("success");
      
      // Cerrar modal después de mostrar el mensaje de éxito
      setTimeout(() => {
        handleClose();
        if (onSuccess) {
          // Pasar el período del curso para cambiar al período correspondiente
          onSuccess(response.course.period);
        }
      }, 2000);
    } catch (err) {
      setState("error");
      
      // Manejar diferentes tipos de errores
      if (err instanceof ApiError) {
        const status = err.status;
        // Obtener el mensaje del error (puede estar en message o generalError)
        // El mensaje del servidor viene en generalError (que se asigna desde parseServerErrors)
        const serverMessage = err.generalError || err.message;
        
        // Determinar si el mensaje es técnico (que debemos evitar mostrar)
        // Un mensaje es técnico si contiene códigos HTTP o términos técnicos
        const isTechnicalMessage = !serverMessage || 
          serverMessage.startsWith("Error ") ||
          serverMessage.match(/^\d{3}/) || // Empieza con código HTTP
          (serverMessage.includes(": ") && (serverMessage.includes("Not Found") || serverMessage.includes("Bad Request") || serverMessage.includes("Forbidden"))) ||
          serverMessage === "Bad Request" ||
          serverMessage === "Not Found" ||
          serverMessage === "Forbidden";
        
        // Determinar si el mensaje es genérico del errorHandler (que debemos reemplazar con labels)
        const isGenericErrorHandlerMessage = 
          serverMessage === "Ocurrió un error. Por favor, intenta de nuevo." ||
          serverMessage === "No se encontró el recurso solicitado." ||
          serverMessage === "La solicitud no es válida. Verifica los datos ingresados." ||
          serverMessage === "No tienes permiso para realizar esta acción." ||
          serverMessage === "Error del servidor. Por favor, intenta más tarde.";
        
        // Para errores 400, 403 y 404, SIEMPRE priorizar el mensaje del servidor
        // Solo usar labels por defecto si el mensaje es técnico o genérico del errorHandler
        if (status === 404) {
          // Para 404, usar el mensaje del servidor si no es técnico ni genérico
          if (serverMessage && !isTechnicalMessage && !isGenericErrorHandlerMessage) {
            setErrorMessage(serverMessage);
          } else {
            setErrorMessage(labels.error.courseNotFound);
          }
        } else if (status === 403) {
          // Para 403, usar el mensaje del servidor si no es técnico ni genérico
          if (serverMessage && !isTechnicalMessage && !isGenericErrorHandlerMessage) {
            setErrorMessage(serverMessage);
          } else {
            setErrorMessage(labels.error.banned);
          }
        } else if (status === 400) {
          // Para 400, priorizar el mensaje del servidor si no es técnico ni genérico
          if (serverMessage && !isTechnicalMessage && !isGenericErrorHandlerMessage) {
            setErrorMessage(serverMessage);
          } else {
            setErrorMessage(labels.error.invalidCode);
          }
        } else if (status !== undefined && status >= 500) {
          setErrorMessage(labels.error.generic);
        } else {
          // Para otros códigos, usar el mensaje del servidor si no es técnico ni genérico
          if (serverMessage && !isTechnicalMessage && !isGenericErrorHandlerMessage) {
            setErrorMessage(serverMessage);
          } else {
            setErrorMessage(labels.error.generic);
          }
        }
      } else {
        console.error("Error no es ApiError:", err);
        setErrorMessage(labels.error.generic);
      }
    }
  };

      const handleClose = () => {
        setDigits(["", "", "", "", "", "", "", ""]);
        setState("idle");
        setErrorMessage("");
        onClose();
      };

  const footer = state === "success" ? null : (
    <div className="flex items-center justify-end gap-3">
      <Button
        type="button"
        variant="secondary"
        onClick={handleClose}
        disabled={state === "loading"}
      >
        {labels.cancelButton}
      </Button>
      <Button
        type="submit"
        form="join-course-form"
        variant="primary"
        disabled={state === "loading" || !validateCodeFormat()}
      >
        {state === "loading" ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Uniéndose...
          </>
        ) : (
          labels.joinButton
        )}
      </Button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={labels.title}
      subtitle={labels.description}
      footer={footer}
      maxWidth="md"
    >
      {state === "success" ? (
        // Estado de éxito: mostrar checkmark y mensaje
        <div className="flex flex-col items-center justify-center py-8 px-4">
          <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mb-6 animate-in fade-in zoom-in duration-300">
            <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-400" />
          </div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
            ¡Unión exitosa!
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 text-center animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
            {labels.success}
          </p>
        </div>
      ) : (
        // Formulario normal
        <form id="join-course-form" onSubmit={handleSubmit} className="space-y-6">
          {/* Input de código de invitación con 8 casillas */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-3">
              Código de invitación
              <span className="text-red-500 ml-1">*</span>
            </label>
            <div className="flex items-center justify-center gap-2" onPaste={handlePaste}>
              {digits.map((digit, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    ref={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="text"
                    value={digit}
                    onChange={(e) => handleDigitChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    disabled={state === "loading"}
                    maxLength={1}
                    className={`
                      w-12 h-14 text-center text-2xl font-bold font-mono
                      rounded-lg border-2
                      border-slate-300 dark:border-slate-600
                      bg-slate-50 dark:bg-surface-dark
                      text-slate-900 dark:text-white
                      focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary
                      disabled:opacity-50 disabled:cursor-not-allowed
                      transition-all
                      ${state === "error" ? "border-red-500 dark:border-red-500" : ""}
                      ${digit ? "border-primary dark:border-primary" : ""}
                    `}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck="false"
                  />
                  {/* Guion después del cuarto dígito */}
                  {index === 3 && (
                    <span className="text-2xl font-bold text-slate-400 dark:text-slate-500 mx-1">
                      -
                    </span>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-center text-slate-500 dark:text-text-secondary">
              Formato: XXXX-XXXX (8 caracteres alfanuméricos)
            </p>
          </div>

          {/* Mensaje de error */}
          {state === "error" && errorMessage && (
            <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4">
              <p className="text-sm font-medium text-red-800 dark:text-red-300">
                {errorMessage}
              </p>
            </div>
          )}
        </form>
      )}
    </Modal>
  );
}

