/**
 * Checkbox estilizado con label.
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */
import { useState } from "react";

interface AGCheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string | React.ReactNode;
  id?: string;
  name?: string;
}

export function AGCheckbox({
  label,
  id,
  name,
  className = "",
  ...props
}: AGCheckboxProps) {
  // Generar ID una sola vez usando lazy initialization
  const [checkboxId] = useState(() => {
    if (id) return id;
    if (name) return name;
    return `checkbox-${Math.random().toString(36).substring(2, 11)}`;
  });

  return (
    <div className="flex items-start pt-2">
      <div className="flex h-5 items-center">
        <input
          id={checkboxId}
          name={name}
          type="checkbox"
          className={`h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-primary focus:ring-primary focus:ring-offset-0 dark:bg-surface-input cursor-pointer ${className}`}
          {...props}
        />
      </div>
      <div className="ml-3 text-sm">
        <label
          htmlFor={checkboxId}
          className="font-normal text-slate-500 dark:text-slate-400 cursor-pointer leading-relaxed"
        >
          {label}
        </label>
      </div>
    </div>
  );
}

