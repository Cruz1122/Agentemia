"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Calculator,
  Check,
  ChevronDown,
  Copy,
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
import { generateInvitationLink } from "@/lib/api/courses";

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

// Colores predefinidos para el curso (más variedad)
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
  const [colorError, setColorError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [invitationLink, setInvitationLink] = useState<string | null>(null);
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);
  const [linkMessage, setLinkMessage] = useState<string | null>(null);
  const [isLinkCopied, setIsLinkCopied] = useState(false);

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
        
        // Si hay un token de invitación existente, construir el enlace
        if (initialData.invitationToken) {
          const fullLink = `${window.location.origin}/join/invite/${initialData.invitationToken}`;
          setInvitationLink(fullLink);
        } else {
          setInvitationLink(null);
        }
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
        setInvitationLink(null);
      }
      setShowAdvanced(false);
      setErrors({});
      setLinkMessage(null);
      setIsLinkCopied(false);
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

  // Validación de color hexadecimal
  const validateHexColor = (color: string): boolean => {
    const hexPattern = /^#[0-9A-Fa-f]{6}$/;
    return hexPattern.test(color);
  };

  // Formatear código automáticamente como XXX-XXX
  const formatCode = (value: string): string => {
    // Remover espacios y guiones existentes, convertir a mayúsculas
    const cleaned = value.replaceAll(/[\s-]/g, "").toUpperCase();
    
    // Limitar a 6 caracteres
    const limited = cleaned.slice(0, 6);
    
    // Si tiene más de 3 caracteres, agregar guion en la mitad
    if (limited.length > 3) {
      return `${limited.slice(0, 3)}-${limited.slice(3)}`;
    }
    
    return limited;
  };

  // Validación
  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof SubjectFormData, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = "El nombre es obligatorio";
    } else if (formData.name.trim().length > 50) {
      newErrors.name = `El nombre no puede exceder 50 caracteres (actual: ${formData.name.trim().length})`;
    }
    
    if (!formData.periodId) {
      newErrors.periodId = "El periodo es obligatorio";
    }

    // Validar código (debe tener formato XXX-XXX, 6 caracteres alfanuméricos)
    if (formData.code) {
      const codeWithoutDash = formData.code.replace("-", "").replace(/\s/g, "");
      if (codeWithoutDash.length !== 6) {
        newErrors.code = "El código debe tener exactamente 6 caracteres (formato: XXX-XXX)";
      } else if (!/^[A-Z0-9]+$/i.test(codeWithoutDash)) {
        newErrors.code = "El código solo puede contener letras y números";
      }
    }

    // Validar color si está presente
    if (formData.color && !validateHexColor(formData.color)) {
      newErrors.color = "El color debe ser un código hexadecimal válido (#RRGGBB)";
      setColorError("Formato inválido. Usa formato #RRGGBB (ej: #7c3bed)");
    } else {
      setColorError(null);
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Generar código de invitación en formato XXXX-XXXX (8 caracteres alfanuméricos)
  const generateInvitationCode = async () => {
    setIsGeneratingCode(true);
    setCodeMessage("Buscando código único...");

    try {
      let attempts = 0;
      let uniqueCode = "";
      const maxAttempts = 20;

      // Caracteres permitidos: letras mayúsculas y números
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

      while (attempts < maxAttempts && !uniqueCode) {
        // Generar 8 caracteres aleatorios
        let randomCode = "";
        for (let i = 0; i < 8; i++) {
          randomCode += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        
        // Formatear como XXXX-XXXX
        const candidate = `${randomCode.slice(0, 4)}-${randomCode.slice(4)}`;
        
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

  // Copiar código de invitación al portapapeles
  const handleCopyInvitationCode = async () => {
    if (!formData.invitationCode) {
      return;
    }

    try {
      await navigator.clipboard.writeText(formData.invitationCode);
      setIsCopied(true);
      const previousMessage = codeMessage;
      setCodeMessage("Código copiado al portapapeles");
      
      // Resetear el estado después de 2 segundos
      setTimeout(() => {
        setIsCopied(false);
        if (previousMessage && previousMessage !== "Código copiado al portapapeles") {
          setCodeMessage(previousMessage);
        } else {
          setCodeMessage(null);
        }
      }, 2000);
    } catch (error) {
      console.error("Error al copiar código:", error);
      setCodeMessage("Error al copiar el código");
    }
  };

  // Generar enlace de invitación
  const handleGenerateInvitationLink = async () => {
    if (!initialData?.id || mode !== "edit") {
      return;
    }

    setIsGeneratingLink(true);
    setLinkMessage(null);

    try {
      const response = await generateInvitationLink(initialData.id);
      const fullLink = `${window.location.origin}${response.invitation_link}`;
      setInvitationLink(fullLink);
      setLinkMessage(labels.form.access.invitationLink.copied);
    } catch (error) {
      console.error("Error al generar enlace:", error);
      setLinkMessage(labels.form.access.invitationLink.error);
    } finally {
      setIsGeneratingLink(false);
    }
  };

  // Copiar enlace de invitación al portapapeles
  const handleCopyInvitationLink = async () => {
    if (!invitationLink) {
      return;
    }

    try {
      await navigator.clipboard.writeText(invitationLink);
      setIsLinkCopied(true);
      setLinkMessage(labels.form.access.invitationLink.copied);
      
      // Resetear el estado después de 2 segundos
      setTimeout(() => {
        setIsLinkCopied(false);
        setLinkMessage(null);
      }, 2000);
    } catch (error) {
      console.error("Error al copiar enlace:", error);
      setLinkMessage("Error al copiar el enlace");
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
    <div className="flex flex-col items-center md:flex-row md:items-center md:justify-between gap-3">
      <p className="text-xs text-slate-500 dark:text-text-secondary text-center md:text-left order-2 md:order-1">
        {isCreate ? labels.footer.create.help : labels.footer.edit.help}
      </p>
      <div className="flex gap-3 justify-center md:justify-start order-1 md:order-2">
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

          {/* Nombre y Código en la misma línea */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Nombre */}
            <div>
              <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
                {labels.form.basicInfo.name.label}
                {labels.form.basicInfo.name.required && (
                  <span className="text-red-500 ml-1">*</span>
                )}
                <span className="text-xs text-slate-500 dark:text-text-secondary ml-2 font-normal">
                  (máx. 50 caracteres)
                </span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value.length <= 50) {
                    setFormData((prev) => ({ ...prev, name: value }));
                  }
                }}
                maxLength={50}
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
              <div className="flex justify-between items-center mt-1">
                {errors.name && (
                  <span className="text-xs text-red-500 dark:text-red-400">
                    {errors.name}
                  </span>
                )}
                <span className="text-xs text-slate-500 dark:text-text-secondary ml-auto">
                  {formData.name.length}/50
                </span>
              </div>
            </div>

            {/* Código */}
            <div>
              <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
                {labels.form.basicInfo.code.label}
                <span className="text-xs text-slate-500 dark:text-text-secondary ml-2 font-normal">
                  (formato: XXX-XXX)
                </span>
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => {
                  const formatted = formatCode(e.target.value);
                  setFormData((prev) => ({ ...prev, code: formatted }));
                }}
                placeholder="ABC-123"
                maxLength={7}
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
                  uppercase
                  ${errors.code ? "border-red-500 dark:border-red-500" : ""}
                `}
              />
              {errors.code && (
                <span className="text-xs text-red-500 dark:text-red-400 mt-1 block">
                  {errors.code}
                </span>
              )}
            </div>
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

          {/* Tipo de curso */}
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

          {/* Código de invitación - Solo para cursos públicos */}
          {formData.isPublic && (
            <div>
              <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
                {labels.form.access.invitationCode.label}
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={formData.invitationCode}
                    readOnly
                    placeholder={labels.form.access.invitationCode.placeholder}
                    className="
                      w-full rounded-lg border
                      border-slate-200 dark:border-border-dark
                      bg-slate-50 dark:bg-surface-dark
                      px-4 py-3 pr-10
                      text-slate-900 dark:text-white
                      placeholder:text-slate-400 dark:placeholder:text-text-secondary
                      cursor-not-allowed
                      transition-colors
                    "
                  />
                  {formData.invitationCode && (
                    <button
                      type="button"
                      onClick={handleCopyInvitationCode}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                      title="Copiar código"
                    >
                      {isCopied ? (
                        <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                      )}
                    </button>
                  )}
                </div>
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
          )}

          {/* Enlace de invitación - Solo para cursos privados */}
          {!formData.isPublic && mode === "edit" && initialData && (
            <div>
              <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
                {labels.form.access.invitationLink.title}
              </label>
              <p className="text-xs text-slate-500 dark:text-text-secondary mb-3">
                {labels.form.access.invitationLink.description}
              </p>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={invitationLink || ""}
                    readOnly
                    placeholder={labels.form.access.invitationLink.empty}
                    className="
                      w-full rounded-lg border
                      border-slate-200 dark:border-border-dark
                      bg-slate-50 dark:bg-surface-dark
                      px-4 py-3 pr-10
                      text-slate-900 dark:text-white
                      placeholder:text-slate-400 dark:placeholder:text-text-secondary
                      cursor-not-allowed
                      transition-colors
                    "
                  />
                  {invitationLink && (
                    <button
                      type="button"
                      onClick={handleCopyInvitationLink}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                      title="Copiar enlace"
                    >
                      {isLinkCopied ? (
                        <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                      )}
                    </button>
                  )}
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleGenerateInvitationLink}
                  disabled={isGeneratingLink}
                  className="px-4 py-3 whitespace-nowrap disabled:opacity-60"
                >
                  {isGeneratingLink
                    ? labels.form.access.invitationLink.loading
                    : invitationLink
                      ? labels.form.access.invitationLink.regenerate
                      : labels.form.access.invitationLink.generate}
                </Button>
              </div>
              {linkMessage && (
                <p className={`text-xs mt-1 flex items-center gap-2 ${
                  linkMessage === labels.form.access.invitationLink.error
                    ? "text-red-500 dark:text-red-400"
                    : "text-slate-500 dark:text-text-secondary"
                }`}>
                  {linkMessage !== labels.form.access.invitationLink.error && (
                    <Check className="w-4 h-4 text-primary" />
                  )}
                  {linkMessage}
                </p>
              )}
            </div>
          )}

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
            <div className="mt-3 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={formData.color}
                  onChange={(e) => {
                    let value = e.target.value.trim();
                    // Asegurar que comience con #
                    if (value && !value.startsWith("#")) {
                      value = `#${value}`;
                    }
                    // Limitar a 7 caracteres (#RRGGBB)
                    if (value.length > 7) {
                      value = value.substring(0, 7);
                    }
                    setCustomColor(value);
                    setFormData((prev) => ({ ...prev, color: value }));
                    
                    // Validar en tiempo real
                    if (value.length === 7) {
                      const hexPattern = /^#[0-9A-Fa-f]{6}$/;
                      if (!hexPattern.test(value)) {
                        setColorError("Formato inválido. Usa formato #RRGGBB (ej: #7c3bed)");
                      } else {
                        setColorError(null);
                      }
                    } else if (value.length > 1) {
                      setColorError("El código debe tener 6 caracteres hexadecimales");
                    } else {
                      setColorError(null);
                    }
                  }}
                  placeholder="#7c3bed"
                  maxLength={7}
                  className={`w-32 rounded-lg border ${colorError ? "border-red-500" : "border-slate-200 dark:border-border-dark"} bg-slate-50 dark:bg-surface-dark px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-secondary focus:border-primary focus:ring-1 focus:ring-primary dark:focus:border-white dark:focus:ring-white transition-colors uppercase`}
                />
                <span className="text-xs text-slate-500 dark:text-text-secondary">
                  También puedes pegar un código HEX.
                </span>
              </div>
              {colorError && (
                <span className="text-xs text-red-500 dark:text-red-400">
                  {colorError}
                </span>
              )}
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
                    console.log("Eliminar curso");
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


