/**
 * Selector de rol (Estudiante/Profesor) con radio buttons estilizados.
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */
import { Backpack, GraduationCap } from "lucide-react";
import { authLabels } from "@/labels";

interface AGRoleSelectorProps {
  value: "student" | "teacher";
  onChange: (value: "student" | "teacher") => void;
  name: string;
  helpText?: string;
}

export function AGRoleSelector({
  value,
  onChange,
  name,
  helpText,
}: Readonly<AGRoleSelectorProps>) {
  const labels = authLabels;

  return (
    <div className="space-y-2 pt-1">
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
        {labels.profileTypeLabel}
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="cursor-pointer relative">
          <input
            className="peer sr-only"
            name={name}
            type="radio"
            value="student"
            checked={value === "student"}
            onChange={() => onChange("student")}
          />
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-surface-input p-3 flex flex-col items-center justify-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary transition-all">
            <Backpack className="w-5 h-5" />
            <span className="text-sm font-medium">{labels.studentOption}</span>
          </div>
        </label>
        <label className="cursor-pointer relative">
          <input
            className="peer sr-only"
            name={name}
            type="radio"
            value="teacher"
            checked={value === "teacher"}
            onChange={() => onChange("teacher")}
          />
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-surface-input p-3 flex flex-col items-center justify-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary transition-all">
            <GraduationCap className="w-5 h-5" />
            <span className="text-sm font-medium">{labels.teacherOption}</span>
          </div>
        </label>
      </div>
      {helpText && (
        <p className="text-xs text-slate-500 dark:text-slate-400 px-1">
          {helpText}
        </p>
      )}
    </div>
  );
}
