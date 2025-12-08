/**
 * Checkbox estilizado con label.
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */
"use client";

import { useId } from "react";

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
  checked,
  ...props
}: Readonly<AGCheckboxProps>) {
  const generatedId = useId();
  const checkboxId = id ?? name ?? generatedId;

  return (
    <label className="flex items-start gap-3 pt-2 cursor-pointer select-none">
      <span className="relative flex h-5 w-5 items-center justify-center shrink-0">
        <input
          id={checkboxId}
          name={name}
          type="checkbox"
          checked={checked}
          className={`sr-only ${className}`}
          {...props}
        />
        <span
          className={`h-5 w-5 rounded-md border-2 transition-all duration-200 flex items-center justify-center ${
            checked
              ? "border-primary bg-primary"
              : "border-slate-300 dark:border-slate-600 bg-white dark:bg-surface-dark"
          }`}
        >
          {checked && (
            <svg
              className="h-3.5 w-3.5 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </span>
      </span>
      <span className="text-sm font-normal text-slate-700 dark:text-slate-300 leading-relaxed">
        {label}
      </span>
    </label>
  );
}
