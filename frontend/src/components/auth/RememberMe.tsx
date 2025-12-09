/**
 * Checkbox de "Recordarme" con estilos específicos.
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */
"use client";

import { Check } from "lucide-react";
import { authLabels } from "@/labels";

interface AGRememberMeProps {
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
}

export function AGRememberMe({ checked, onChange }: AGRememberMeProps) {
  return (
    <label className="flex items-center gap-2 cursor-pointer group">
      <div className="relative">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        <div
          className={`w-4 h-4 rounded border transition-all flex items-center justify-center ${
            checked
              ? "bg-primary border-primary"
              : "border-border-dark bg-surface-dark"
          } peer-focus:ring-2 peer-focus:ring-primary peer-focus:ring-offset-2 peer-focus:ring-offset-background-dark`}
        >
          {checked && (
            <Check className="w-3 h-3 text-white" strokeWidth={3} />
          )}
        </div>
      </div>
      <span className="text-sm text-text-secondary group-hover:text-white transition-colors">
        {authLabels.rememberMe}
      </span>
    </label>
  );
}

