"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";

export interface DropdownOption<T = string> {
  value: T;
  label: string;
}

interface DropdownProps<T = string> {
  options: DropdownOption<T>[];
  value?: T;
  onChange?: (value: T) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function Dropdown<T = string>({
  options,
  value,
  onChange,
  placeholder = "Seleccionar...",
  className = "",
  disabled = false,
}: DropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleSelect = (option: DropdownOption<T>) => {
    onChange?.(option.value);
    setIsOpen(false);
  };

  return (
    <div className={`relative min-w-[200px] ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          appearance-none w-full bg-slate-50 dark:bg-surface-dark border border-slate-200 dark:border-border-dark 
          text-slate-900 dark:text-white text-sm rounded-lg 
          focus:ring-primary focus:border-primary block p-3 pr-10 outline-none transition-all duration-200
          cursor-pointer hover:border-primary/50 disabled:opacity-50 disabled:cursor-not-allowed
          ${isOpen ? "border-primary ring-1 ring-primary" : ""}
        `}
      >
        <span className="block truncate text-left">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
      </button>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 dark:text-text-secondary">
        <ChevronDown
          className={`w-5 h-5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-surface-dark border border-slate-200 dark:border-border-dark rounded-lg shadow-lg overflow-hidden dropdown-menu">
          <div className="max-h-60 overflow-auto">
            {options.length === 0 ? (
              <div className="px-3 py-2 text-sm text-slate-500 dark:text-text-secondary">No hay opciones</div>
            ) : (
              options.map((option, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleSelect(option)}
                  className={`
                    w-full text-left px-3 py-2 text-sm text-slate-900 dark:text-white transition-colors duration-150
                    hover:bg-primary/10 hover:text-primary dark:hover:text-primary
                    ${value === option.value ? "bg-primary/20 text-primary font-medium" : ""}
                  `}
                >
                  {option.label}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

