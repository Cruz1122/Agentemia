/**
 * Campo de formulario con label e icono.
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */
import { LucideIcon } from "lucide-react";

interface AGFormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: LucideIcon;
  error?: string | null;
}

export function AGFormField({
  label,
  icon: Icon,
  error,
  className = "",
  ...props
}: Readonly<AGFormFieldProps>) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-slate-900 dark:text-white text-sm font-medium">
        {label}
      </span>
      <div className="relative group">
        <input
          className={`w-full rounded-lg border border-slate-200 dark:border-border-dark bg-slate-50 dark:bg-surface-dark py-4 px-4 pl-12 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary focus:border-primary focus:ring-1 focus:ring-primary dark:focus:border-white dark:focus:ring-white transition-colors ${className} ${
            error ? "border-red-500 dark:border-red-500" : ""
          }`}
          {...props}
        />
        <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary w-3.5 h-3.5 pointer-events-none transition-transform duration-200 group-focus-within:scale-110 group-focus-within:text-primary dark:group-focus-within:text-white" />
      </div>
      {error && (
        <span className="text-xs text-red-500 dark:text-red-400">{error}</span>
      )}
    </label>
  );
}
