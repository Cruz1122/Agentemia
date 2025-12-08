/**
 * Campo de contraseña con toggle de visibilidad.
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */
"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

interface AGPasswordFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  error?: string | null;
}

export function AGPasswordField({
  label,
  error,
  className = "",
  ...props
}: Readonly<AGPasswordFieldProps>) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <label className="flex flex-col gap-2">
      <span className="text-slate-900 dark:text-white text-sm font-medium">
        {label}
      </span>
      <div className="relative group">
        <input
          type={showPassword ? "text" : "password"}
          className={`w-full rounded-lg border border-slate-200 dark:border-border-dark bg-slate-50 dark:bg-surface-dark py-4 px-4 pl-12 pr-12 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary focus:border-primary focus:ring-1 focus:ring-primary dark:focus:border-white dark:focus:ring-white transition-colors ${className} ${
            error ? "border-red-500 dark:border-red-500" : ""
          }`}
          {...props}
        />
        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary w-3.5 h-3.5 pointer-events-none transition-transform duration-200 group-focus-within:scale-110 group-focus-within:text-primary dark:group-focus-within:text-white" />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary hover:text-white transition-colors cursor-pointer group-focus-within:text-primary dark:group-focus-within:text-white"
        >
          {showPassword ? (
            <EyeOff className="w-3.5 h-3.5 transition-transform duration-200 group-focus-within:scale-110" />
          ) : (
            <Eye className="w-3.5 h-3.5 transition-transform duration-200 group-focus-within:scale-110" />
          )}
        </button>
      </div>
      {error && (
        <span className="text-xs text-red-500 dark:text-red-400">{error}</span>
      )}
    </label>
  );
}
