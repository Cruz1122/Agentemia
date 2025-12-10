"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { IconButton } from "./IconButton";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  maxWidth?: "sm" | "md" | "lg" | "xl";
}

const maxWidthClasses = {
  sm: "max-w-[640px]",
  md: "max-w-[680px]",
  lg: "max-w-[720px]",
  xl: "max-w-[800px]",
};

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  className = "",
  maxWidth = "lg",
}: Readonly<ModalProps>) {
  const modalRef = useRef<HTMLDivElement>(null);

  // Prevenir scroll del body cuando el modal está abierto
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Cerrar con Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  // Cerrar al hacer clic fuera (solo si no se está arrastrando)
  const mouseDownRef = useRef<{ x: number; y: number } | null>(null);
  
  const handleOverlayMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      mouseDownRef.current = { x: e.clientX, y: e.clientY };
    }
  };
  
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && mouseDownRef.current) {
      const { x, y } = mouseDownRef.current;
      // Solo cerrar si el mouse no se movió mucho (menos de 5px)
      const moved = Math.abs(e.clientX - x) > 5 || Math.abs(e.clientY - y) > 5;
      if (!moved) {
        onClose();
      }
      mouseDownRef.current = null;
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay - Fixed para cubrir toda la pantalla incluso con scroll */}
      <div 
        className="fixed top-0 left-0 right-0 bottom-0 z-50 bg-black/50 dark:bg-black/70 backdrop-blur-sm m-0 p-0"
        style={{ margin: 0, padding: 0 }}
        onMouseDown={handleOverlayMouseDown}
        onClick={handleOverlayClick}
      />
      
      {/* Modal Container */}
      <div className="fixed top-0 left-0 right-0 bottom-0 z-50 flex items-center justify-center p-4 pointer-events-none">
      
        {/* Modal */}
        <div
          ref={modalRef}
          className={`
            relative z-10 w-full ${maxWidthClasses[maxWidth]}
            bg-white dark:bg-surface-dark
            rounded-2xl shadow-xl
            flex flex-col
            max-h-[90vh]
            pointer-events-auto
            ${className}
          `}
          onClick={(e) => e.stopPropagation()}
        >
        {/* Header */}
        {(title || subtitle) && (
          <div className="flex items-start justify-between px-6 md:px-8 pt-6 md:pt-8 pb-4 border-b border-slate-200 dark:border-border-dark">
            <div className="flex-1 pr-4">
              {title && (
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-sm text-slate-500 dark:text-text-secondary">
                  {subtitle}
                </p>
              )}
            </div>
            <IconButton
              icon={X}
              onClick={onClose}
              variant="ghost"
              className="flex-shrink-0"
            />
          </div>
        )}

        {/* Body - Scrollable */}
        <div className="flex-1 overflow-y-auto px-6 md:px-8 py-6">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="px-6 md:px-8 py-4 border-t border-slate-200 dark:border-border-dark">
            {footer}
          </div>
        )}
        </div>
      </div>
    </>
  );
}

