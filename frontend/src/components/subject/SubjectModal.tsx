"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Calculator,
  Check,
  Cpu,
  FlaskConical,
  Globe2,
  Lock,
  LucideIcon,
  Palette,
  Rocket,
  Settings,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Modal } from "@/components/common/Modal";
import { Dropdown, DropdownOption } from "@/components/common/Dropdown";
import { Textarea } from "@/components/common/Textarea";
import { Button } from "@/components/common/Button";
import { subjectLabels } from "@/labels";
import { SubjectFormData, Period, Subject } from "@/types/subject";

interface SubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: SubjectFormData) => void;
  mode: "create" | "edit";
  initialData?: Subject;
  periods: Period[];
}

type ColorOption = { value: string; label: string; color: string };
type IconOption = { value: string; label: string; icon: LucideIcon };

// Colores predefinidos para la materia (más variedad)
const colorOptions: ColorOption[] = [
  { value: "#7c3bed", label: "Morado", color: "#7c3bed" },
  { value: "#3b82f6", label: "Azul", color: "#3b82f6" },
  { value: "#10b981", label: "Verde", color: "#10b981" },
  { value: "#f59e0b", label: "Naranja", color: "#f59e0b" },
  { value: "#ef4444", label: "Rojo", color: "#ef4444" },
  { value: "#06b6d4", label: "Cyan", color: "#06b6d4" },
  { value: "#ec4899", label: "Rosa", color: "#ec4899" },
  { value: "#6366f1", label: "Índigo", color: "#6366f1" },
];

// Iconos predefinidos usando Lucide (sin emojis)
const iconOptions: IconOption[] = [
  { value: "book-open", label: "Libro", icon: BookOpen },
  { value: "cpu", label: "Computación", icon: Cpu },
  { value: "flask", label: "Laboratorio", icon: FlaskConical },
  { value: "calculator", label: "Matemáticas", icon: Calculator },
  { value: "palette", label: "Arte y diseño", icon: Palette },
  { value: "globe", label: "Mundo", icon: Globe2 },
  { value: "sparkles", label: "Creatividad", icon: Sparkles },
  { value: "rocket", label: "Innovación", icon: Rocket },
  { value: "settings", label: "Ingeniería", icon: Settings },
];

export function SubjectModal({
  isOpen,
  onClose,
  onSubmit,
  mode,
  initialData,
  periods,
}: Readonly<SubjectModalProps>) {
  const labels = subjectLabels;
  const isCreate = mode === "create";

  // Estado del formulario
  const [formData, setFormData] = useState<SubjectFormData>({
    name: "",
    code: "",
    periodId: "",
    description: "",
    isPublic: false,
    invitationCode: "",
    color: colorOptions[0].value,
    icon: iconOptions[0].value,
  });

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof SubjectFormData, string>>>({});
  const [customColor, setCustomColor] = useState("#6366f1");
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);
  const [codeMessage, setCodeMessage] = useState<string | null>(null);

  // Inicializar con datos existentes en modo edición
  useEffect(() => {
    if (isOpen) {
      if (initialData && mode === "edit") {
        const colorToUse = initialData.color || colorOptions[0].value;
        setFormData({
          name: initialData.name || "",
          code: initialData.code || "",
          periodId: initialData.periodId || "",
          description: initialData.description || "",
          isPublic: initialData.isPublic ?? false,
          invitationCode: initialData.invitationCode || "",
          color: colorToUse,
          icon: initialData.icon || iconOptions[0].value,
        });
        setCustomColor(colorToUse);
      } else {
        // Reset para creación
        setFormData({
          name: "",
          code: "",
          periodId: "",
          description: "",
          isPublic: false,
          invitationCode: "",
          color: colorOptions[0].value,
          icon: iconOptions[0].value,
        });
        setCustomColor(colorOptions[0].value);
      }
      setShowAdvanced(false);
      setErrors({});
    }
  }, [isOpen, initialData, mode]);

  // Validar disponibilidad del código en backend
  const validateInvitationCodeUniqueness = async (code: string) => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL;
    if (!apiBase) {
      // Sin backend configurado, asumimos que es válido para no bloquear al usuario.
      return true;
    }

    const response = await fetch(
      `${apiBase}/subjects/check-invitation?code=${encodeURIComponent(code)}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error("No se pudo validar el código");
    }

    const data = await response.json();
    return data?.isUnique ?? true;
  };

  // Validación
  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof SubjectFormData, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = "El nombre es obligatorio";
    }
    if (!formData.periodId) {
      newErrors.periodId = "El periodo es obligatorio";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Generar código de invitación
  const generateInvitationCode = async () => {
    const base = (formData.code || formData.name || "MAT")
      .replace(/\s+/g, "")
      .slice(0, 8)
      .toUpperCase();
    const period = periods.find((p) => p.id === formData.periodId);
    const periodStr = period ? `${period.year}-${period.semester || 1}` : "2025-1";

    setIsGeneratingCode(true);
    setCodeMessage("Buscando código único...");

    try {
      let attempts = 0;
      let uniqueCode = "";

      while (attempts < 5 && !uniqueCode) {
        const randomChunk = Math.random().toString(36).substring(2, 6).toUpperCase();
        const candidate = `${base}-${periodStr}-${randomChunk}`;
        // Verificar en base de datos
        const isUnique = await validateInvitationCodeUniqueness(candidate);
        if (isUnique) {
          uniqueCode = candidate;
        }
        attempts += 1;
      }

      if (uniqueCode) {
        setFormData((prev) => ({ ...prev, invitationCode: uniqueCode }));
        setCodeMessage("Código disponible y reservado.");
      } else {
        setCodeMessage("No se encontró un código único, intenta de nuevo.");
      }
    } catch (error) {
      console.error(error);
      setCodeMessage("Error al validar el código, revisa tu conexión.");
    } finally {
      setIsGeneratingCode(false);
    }
  };

  // Manejar submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  // Opciones de periodo para el dropdown
  const periodOptions: DropdownOption<string>[] = useMemo(
    () => periods.map((p) => ({ value: p.id, label: p.label })),
    [periods]
  );

  // Verificar si el formulario es válido
  const isValid = formData.name.trim() !== "" && formData.periodId !== "";

  // Footer del modal
  const footer = (
    <div className="flex items-center justify-between">
      <p className="text-xs text-slate-500 dark:text-text-secondary">
        {isCreate ? labels.footer.create.help : labels.footer.edit.help}
      </p>
      <div className="flex gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={onClose}
          className="px-4 py-2"
        >
          {isCreate ? labels.footer.create.cancel : labels.footer.edit.cancel}
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={!isValid}
          className="px-4 py-2"
          onClick={handleSubmit}
        >
          {isCreate ? labels.footer.create.submit : labels.footer.edit.submit}
        </Button>
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isCreate ? labels.modal.create.title : labels.modal.edit.title}
      subtitle={isCreate ? labels.modal.create.subtitle : labels.modal.edit.subtitle}
      footer={footer}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Bloque 1: Información básica */}
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {labels.form.basicInfo.title}
          </h3>

          {/* Nombre */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
              {labels.form.basicInfo.name.label}
              {labels.form.basicInfo.name.required && (
                <span className="text-red-500 ml-1">*</span>
              )}
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              placeholder={labels.form.basicInfo.name.placeholder}
              className={`
                w-full rounded-lg border
                border-slate-200 dark:border-border-dark
                bg-slate-50 dark:bg-surface-dark
                px-4 py-3
                text-slate-900 dark:text-white
                placeholder:text-slate-400 dark:placeholder:text-text-secondary
                focus:border-primary focus:ring-1 focus:ring-primary
                dark:focus:border-white dark:focus:ring-white
                transition-colors
                ${errors.name ? "border-red-500 dark:border-red-500" : ""}
              `}
            />
            {errors.name && (
              <span className="text-xs text-red-500 dark:text-red-400 mt-1 block">
                {errors.name}
              </span>
            )}
          </div>

          {/* Código */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
              {labels.form.basicInfo.code.label}
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData((prev) => ({ ...prev, code: e.target.value }))}
              placeholder={labels.form.basicInfo.code.placeholder}
              className="w-full rounded-lg border border-slate-200 dark:border-border-dark bg-slate-50 dark:bg-surface-dark px-4 py-3 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary focus:border-primary focus:ring-1 focus:ring-primary dark:focus:border-white dark:focus:ring-white transition-colors"
            />
          </div>

          {/* Periodo */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
              {labels.form.basicInfo.period.label}
              {labels.form.basicInfo.period.required && (
                <span className="text-red-500 ml-1">*</span>
              )}
            </label>
            <Dropdown
              options={periodOptions}
              value={formData.periodId}
              onChange={(value) => setFormData((prev) => ({ ...prev, periodId: value }))}
              placeholder={labels.form.basicInfo.period.placeholder}
              className="w-full"
            />
            {errors.periodId && (
              <span className="text-xs text-red-500 dark:text-red-400 mt-1 block">
                {errors.periodId}
              </span>
            )}
          </div>

          {/* Descripción */}
          <div>
            <Textarea
              label={labels.form.basicInfo.description.label}
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder={labels.form.basicInfo.description.placeholder}
              rows={4}
            />
          </div>
        </div>

        {/* Bloque 2: Acceso y visibilidad */}
        <div className="space-y-6 pt-6 border-t border-slate-200 dark:border-border-dark">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {labels.form.access.title}
          </h3>

          {/* Tipo de materia */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-3">
              {labels.form.access.type.label}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="cursor-pointer relative">
                <input
                  type="radio"
                  name="subjectType"
                  checked={!formData.isPublic}
                  onChange={() => setFormData((prev) => ({ ...prev, isPublic: false }))}
                  className="peer sr-only"
                />
                <div className="rounded-lg border border-slate-200 dark:border-border-dark bg-slate-50 dark:bg-surface-dark p-4 flex flex-col gap-2 hover:bg-slate-100 dark:hover:bg-surface-input peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary transition-all">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-slate-500 dark:text-text-secondary peer-checked:text-primary" />
                    <span className="text-sm font-medium text-slate-900 dark:text-white peer-checked:text-primary">
                      {labels.form.access.type.private}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-text-secondary">
                    {labels.form.access.type.privateHelp}
                  </span>
                </div>
              </label>
              <label className="cursor-pointer relative">
                <input
                  type="radio"
                  name="subjectType"
                  checked={formData.isPublic}
                  onChange={() => setFormData((prev) => ({ ...prev, isPublic: true }))}
                  className="peer sr-only"
                />
                <div className="rounded-lg border border-slate-200 dark:border-border-dark bg-slate-50 dark:bg-surface-dark p-4 flex flex-col gap-2 hover:bg-slate-100 dark:hover:bg-surface-input peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary transition-all">
                  <div className="flex items-center gap-2">
                    <Globe2 className="w-4 h-4 text-slate-500 dark:text-text-secondary peer-checked:text-primary" />
                    <span className="text-sm font-medium text-slate-900 dark:text-white peer-checked:text-primary">
                      {labels.form.access.type.public}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-text-secondary">
                    {labels.form.access.type.publicHelp}
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* Código de invitación */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
              {labels.form.access.invitationCode.label}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={formData.invitationCode}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, invitationCode: e.target.value }))
                }
                placeholder={labels.form.access.invitationCode.placeholder}
                readOnly={!isCreate}
                className={`
                  flex-1 rounded-lg border
                  border-slate-200 dark:border-border-dark
                  bg-slate-50 dark:bg-surface-dark
                  px-4 py-3
                  text-slate-900 dark:text-white
                  placeholder:text-slate-400 dark:placeholder:text-text-secondary
                  focus:border-primary focus:ring-1 focus:ring-primary
                  dark:focus:border-white dark:focus:ring-white
                  transition-colors
                  ${!isCreate ? "bg-slate-100 dark:bg-surface-input cursor-not-allowed" : ""}
                `}
              />
              <Button
                type="button"
                variant="secondary"
                onClick={generateInvitationCode}
                disabled={isGeneratingCode}
                className="px-4 py-3 whitespace-nowrap disabled:opacity-60"
              >
                {isGeneratingCode
                  ? "Generando..."
                  : isCreate
                    ? labels.form.access.invitationCode.generate
                    : labels.form.access.invitationCode.regenerate}
              </Button>
            </div>
            {codeMessage && (
              <p className="text-xs text-slate-500 dark:text-text-secondary mt-1 flex items-center gap-2">
                <Check className="w-4 h-4 text-primary" />
                {codeMessage}
              </p>
            )}
          </div>

          {/* Color */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
              {labels.form.access.color.label}{" "}
              <span className="text-slate-500 dark:text-text-secondary text-xs font-normal">
                {labels.form.access.color.optional}
              </span>
            </label>
            <div className="grid grid-cols-9 gap-2">
              {colorOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, color: option.value }))}
                  className={`
                    aspect-square rounded-lg border-2 transition-all
                    ${formData.color === option.value ? "border-primary scale-110 ring-2 ring-primary/50" : "border-slate-300 dark:border-border-dark"}
                    hover:scale-105
                  `}
                  style={{ backgroundColor: option.color }}
                  aria-label={option.label}
                />
              ))}
               <label
                 className={`
                   relative aspect-square rounded-lg border-2 flex items-center justify-center cursor-pointer transition-all
                   ${formData.color === customColor && !colorOptions.some(opt => opt.value === formData.color) ? "border-primary scale-110 ring-2 ring-primary/50" : "border-dashed border-slate-300 dark:border-border-dark"}
                   hover:scale-105 bg-slate-50 dark:bg-surface-dark
                 `}
               >
                 <Palette className="w-5 h-5 text-slate-600 dark:text-text-secondary" />
                 <input
                   type="color"
                   value={customColor}
                   onChange={(e) => {
                     setCustomColor(e.target.value);
                     setFormData((prev) => ({ ...prev, color: e.target.value }));
                   }}
                   className="absolute inset-0 opacity-0 cursor-pointer"
                   aria-label="Selector de color personalizado"
                 />
               </label>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <input
                type="text"
                value={formData.color}
                onChange={(e) => {
                  const value = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`;
                  setCustomColor(value);
                  setFormData((prev) => ({ ...prev, color: value }));
                }}
                placeholder="#AABBCC"
                className="w-32 rounded-lg border border-slate-200 dark:border-border-dark bg-slate-50 dark:bg-surface-dark px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary focus:border-primary focus:ring-1 focus:ring-primary dark:focus:border-white dark:focus:ring-white transition-colors"
              />
              <span className="text-xs text-slate-500 dark:text-text-secondary">
                También puedes pegar un código HEX.
              </span>
            </div>
          </div>

          {/* Icono */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
              {labels.form.access.icon.label}{" "}
              <span className="text-slate-500 dark:text-text-secondary text-xs font-normal">
                {labels.form.access.icon.optional}
              </span>
            </label>
            <div className="grid grid-cols-9 gap-2">
              {iconOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, icon: option.value }))}
                  className={`
                    aspect-square rounded-lg border-2 transition-all flex items-center justify-center
                    ${formData.icon === option.value ? "border-primary scale-110 ring-2 ring-primary/50 bg-primary/10" : "border-slate-300 dark:border-border-dark bg-slate-50 dark:bg-surface-dark"}
                    hover:scale-105
                  `}
                  aria-label={option.label}
                >
                  <option.icon className="w-5 h-5" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sección avanzada (solo edición) */}
        {!isCreate && (
          <div className="pt-6 border-t border-slate-200 dark:border-border-dark">
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-2 text-sm text-slate-600 dark:text-text-secondary hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform ${showAdvanced ? "rotate-180" : ""}`}
              />
              {labels.form.advanced.expand}
            </button>

            {showAdvanced && (
              <div className="mt-4 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                <p className="text-sm text-red-600 dark:text-red-400 mb-3">
                  {labels.form.advanced.delete.warning}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    // TODO: Abrir modal de confirmación
                    console.log("Eliminar materia");
                  }}
                  className="flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  {labels.form.advanced.delete.label}
                </button>
              </div>
            )}
          </div>
        )}
      </form>
    </Modal>
  );
}


