"use client";

import { ToastProvider } from "@/contexts/ToastContext";
import { ToastContainer } from "./ToastContainer";
import { useToastContext } from "@/contexts/ToastContext";

function ToastContainerWrapper() {
  const { toasts, removeToast } = useToastContext();
  return <ToastContainer toasts={toasts} onClose={removeToast} />;
}

export function ToastProviderWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      {children}
      <ToastContainerWrapper />
    </ToastProvider>
  );
}

