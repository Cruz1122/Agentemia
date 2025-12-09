"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastProps {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
  onClose: (id: string) => void;
}

const toastConfig: Record<
  ToastType,
  { color: string; icon: typeof CheckCircle2; bgColor: string }
> = {
  success: {
    color: "#10b981",
    icon: CheckCircle2,
    bgColor: "rgba(16, 185, 129, 0.1)",
  },
  error: {
    color: "#ef4444",
    icon: AlertCircle,
    bgColor: "rgba(239, 68, 68, 0.1)",
  },
  warning: {
    color: "#f59e0b",
    icon: AlertTriangle,
    bgColor: "rgba(245, 158, 11, 0.1)",
  },
  info: {
    color: "#3b82f6",
    icon: Info,
    bgColor: "rgba(59, 130, 246, 0.1)",
  },
};

export function Toast({
  id,
  type,
  message,
  duration = 5000,
  onClose,
}: Readonly<ToastProps>) {
  const [isExiting, setIsExiting] = useState(false);
  const config = toastConfig[type];
  const Icon = config.icon;

  const handleClose = () => {
    setIsExiting(true);
    // Esperar a que termine la animación antes de remover
    setTimeout(() => {
      onClose(id);
    }, 300);
  };

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, duration);

      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duration, id]);

  return (
    <div
      className={`
        relative flex items-center gap-3 rounded-lg border border-border-dark
        bg-surface-dark p-4 shadow-lg min-w-[320px] max-w-[420px]
        ${isExiting ? "animate-slide-out-right" : "animate-slide-in-right"}
      `}
      role="alert"
      aria-live="polite"
    >
      {/* Banda de color lateral */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-lg"
        style={{ backgroundColor: config.color }}
      />

      {/* Contenido */}
      <div className="flex items-center gap-3 pl-3 flex-1">
        {/* Icono */}
        <div
          className="flex-shrink-0 rounded-lg p-1.5 flex items-center justify-center"
          style={{
            backgroundColor: config.bgColor,
            color: config.color,
          }}
        >
          <Icon className="w-5 h-5" style={{ color: config.color }} />
        </div>

        {/* Mensaje */}
        <div className="flex-1 min-w-0 flex items-center">
          <p className="text-sm font-medium text-white break-words">
            {message}
          </p>
        </div>

        {/* Botón de cierre */}
        <button
          onClick={handleClose}
          className="flex-shrink-0 rounded p-1 text-text-secondary hover:text-white hover:bg-surface-input transition-colors flex items-center justify-center"
          aria-label="Cerrar notificación"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

