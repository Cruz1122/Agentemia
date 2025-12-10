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
  AlertTriangle,
} from "lucide-react";
import { Dropdown, DropdownOption } from "@/components/common/Dropdown";
import { Textarea } from "@/components/common/Textarea";
import { Button } from "@/components/common/Button";
import { Modal } from "@/components/common/Modal";
import { courseLabels } from "@/labels/course";
import { Period } from "@/types/subject";
import { CourseResponse, CourseSummaryResponse } from "@/lib/api/courses";
import { updateCourse, generateInvitationLink, deleteCourse, leaveCourse } from "@/lib/api/courses";
import { CourseCreateRequest } from "@/lib/api/courses";
import { useUser } from "@/context/UserContext";
import { useToast } from "@/hooks/useToast";
import { getErrorMessage } from "@/utils/errorMessages";

interface CourseSettingsFormProps {
  courseId: string;
  courseData: CourseSummaryResponse;
  courseDetails: CourseResponse;
  periods: Period[];
  onUpdate: () => void;
  onLeave: () => void;
  onDelete: () => void;
}

type ColorOption = { value: string; label: string; color: string };
type IconOption = { value: string; label: string; icon: LucideIcon };

// Colores predefinidos para el curso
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

// Iconos predefinidos usando Lucide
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

export function CourseSettingsForm({
  courseId,
  courseData,
  courseDetails,
  periods,
  onUpdate,
  onLeave,
  onDelete,
}: Readonly<CourseSettingsFormProps>) {
  const { user } = useUser();
  const toast = useToast();
  const labels = courseLabels.settings;
  const canEdit = courseData.user_role === "admin" || courseData.user_role === "moderator";
  const isAdmin = courseData.user_role === "admin";
  const isCreator = user?.id === courseDetails.created_by;

  // Estado del formulario
  const [formData, setFormData] = useState({
    name: courseDetails.name || "",
    code: courseDetails.code || "",
    periodId: courseData.period || "",
    description: courseDetails.description || "",
    isPublic: courseDetails.visibility === "public",
    invitationCode: courseDetails.invitation_code || "",
    color: courseDetails.color || colorOptions[0].value,
    icon: courseDetails.icon || iconOptions[0].value,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [customColor, setCustomColor] = useState(courseDetails.color || "#6366f1");
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);
  const [codeMessage, setCodeMessage] = useState<string | null>(null);
  const [colorError, setColorError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [invitationLink, setInvitationLink] = useState<string | null>(null);
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);
  const [linkMessage, setLinkMessage] = useState<string | null>(null);
  const [isLinkCopied, setIsLinkCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showAdminWarningModal, setShowAdminWarningModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Inicializar enlace de invitación si existe
  useEffect(() => {
    if (courseDetails.invitation_token) {
      const fullLink = `${window.location.origin}/join/invite/${courseDetails.invitation_token}`;
      setInvitationLink(fullLink);
    }
  }, [courseDetails.invitation_token]);

  // Validación de color hexadecimal
  const validateHexColor = (color: string): boolean => {
    const hexPattern = /^#[0-9A-Fa-f]{6}$/;
    return hexPattern.test(color);
  };

  // Formatear código automáticamente como XXX-XXX
  const formatCode = (value: string): string => {
    const cleaned = value.replaceAll(/[\s-]/g, "").toUpperCase();
    const limited = cleaned.slice(0, 6);
    if (limited.length > 3) {
      return `${limited.slice(0, 3)}-${limited.slice(3)}`;
    }
    return limited;
  };

  // Validación
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "El nombre es obligatorio";
    } else if (formData.name.trim().length > 50) {
      newErrors.name = `El nombre no puede exceder 50 caracteres`;
    }

    if (!formData.periodId) {
      newErrors.periodId = "El periodo es obligatorio";
    }

    if (formData.code) {
      const codeWithoutDash = formData.code.replace("-", "").replace(/\s/g, "");
      if (codeWithoutDash.length !== 6) {
        newErrors.code = "El código debe tener exactamente 6 caracteres (formato: XXX-XXX)";
      } else if (!/^[A-Z0-9]+$/i.test(codeWithoutDash)) {
        newErrors.code = "El código solo puede contener letras y números";
      }
    }

    if (formData.color && !validateHexColor(formData.color)) {
      newErrors.color = "El color debe ser un código hexadecimal válido (#RRGGBB)";
      setColorError("Formato inválido. Usa formato #RRGGBB");
    } else {
      setColorError(null);
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Generar código de invitación
  const generateInvitationCode = async () => {
    setIsGeneratingCode(true);
    setCodeMessage("Generando código único...");

    try {
      let attempts = 0;
      let uniqueCode = "";
      const maxAttempts = 20;
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

      while (attempts < maxAttempts && !uniqueCode) {
        let randomCode = "";
        for (let i = 0; i < 8; i++) {
          randomCode += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        const candidate = `${randomCode.slice(0, 4)}-${randomCode.slice(4)}`;
        // En una implementación real, verificarías en el backend
        uniqueCode = candidate;
        attempts += 1;
      }

      if (uniqueCode) {
        setFormData((prev) => ({ ...prev, invitationCode: uniqueCode }));
        setCodeMessage("Código generado exitosamente.");
      } else {
        setCodeMessage("No se encontró un código único, intenta de nuevo.");
      }
    } catch (error) {
      console.error(error);
      setCodeMessage("Error al generar el código");
    } finally {
      setIsGeneratingCode(false);
    }
  };

  // Copiar código de invitación
  const handleCopyInvitationCode = async () => {
    if (!formData.invitationCode) return;
    try {
      await navigator.clipboard.writeText(formData.invitationCode);
      setIsCopied(true);
      setCodeMessage("Código copiado al portapapeles");
      setTimeout(() => {
        setIsCopied(false);
        setCodeMessage(null);
      }, 2000);
    } catch (error) {
      console.error("Error al copiar código:", error);
      setCodeMessage("Error al copiar el código");
    }
  };

  // Generar enlace de invitación
  const handleGenerateInvitationLink = async () => {
    setIsGeneratingLink(true);
    setLinkMessage(null);

    try {
      const response = await generateInvitationLink(courseId);
      const fullLink = `${window.location.origin}${response.invitation_link}`;
      setInvitationLink(fullLink);
      setLinkMessage("Enlace generado exitosamente");
    } catch (error) {
      console.error("Error al generar enlace:", error);
      setLinkMessage("Error al generar el enlace");
    } finally {
      setIsGeneratingLink(false);
    }
  };

  // Copiar enlace de invitación
  const handleCopyInvitationLink = async () => {
    if (!invitationLink) return;
    try {
      await navigator.clipboard.writeText(invitationLink);
      setIsLinkCopied(true);
      setLinkMessage("Enlace copiado al portapapeles");
      setTimeout(() => {
        setIsLinkCopied(false);
        setLinkMessage(null);
      }, 2000);
    } catch (error) {
      console.error("Error al copiar enlace:", error);
      setLinkMessage("Error al copiar el enlace");
    }
  };

  // Guardar cambios
  const handleSave = async () => {
    if (!validate() || !canEdit) return;

    setIsSaving(true);
    try {
      const courseData: CourseCreateRequest = {
        code: formData.code,
        name: formData.name,
        description: formData.description || "",
        period: formData.periodId,
        visibility: formData.isPublic ? "public" : "private",
        invitation_code: formData.invitationCode || null,
        color: formData.color || null,
        icon: formData.icon || null,
      };

      await updateCourse(courseId, courseData);
      toast.success(labels.edit.success);
      onUpdate();
    } catch (error) {
      console.error("Error al guardar:", error);
      const errorMessage = getErrorMessage(error, labels.edit.error);
      toast.error(errorMessage);
      setErrors({ general: errorMessage });
    } finally {
      setIsSaving(false);
    }
  };

  // Manejar abandono
  const handleLeaveClick = () => {
    if (isAdmin && isCreator) {
      setShowAdminWarningModal(true);
    } else {
      setShowLeaveModal(true);
    }
  };

  const handleConfirmLeave = async () => {
    if (!courseId) {
      toast.error("Error: No se pudo obtener el ID del curso");
      return;
    }
    
    setIsLeaving(true);
    try {
      const response = await leaveCourse(courseId);
      setShowLeaveModal(false);
      setShowAdminWarningModal(false);
      toast.success(response.message);
      onLeave();
    } catch (error) {
      console.error("Error al abandonar:", error);
      const errorMessage = getErrorMessage(error, labels.leave.error);
      toast.error(errorMessage);
      setErrors({ general: errorMessage });
    } finally {
      setIsLeaving(false);
    }
  };

  // Manejar eliminación
  const handleDeleteClick = () => {
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteCourse(courseId);
      setShowDeleteModal(false);
      toast.success(labels.delete.success);
      onDelete();
    } catch (error) {
      console.error("Error al eliminar:", error);
      const errorMessage = getErrorMessage(error, labels.delete.error);
      toast.error(errorMessage);
      setErrors({ general: errorMessage });
    } finally {
      setIsDeleting(false);
    }
  };

  // Opciones de periodo
  const periodOptions: DropdownOption<string>[] = useMemo(
    () => periods.map((p) => ({ value: p.id, label: p.label })),
    [periods]
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white mb-2">{labels.title}</h1>
        <p className="text-slate-400">{labels.description}</p>
      </div>

      {errors.general && (
        <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-400">
          {errors.general}
        </div>
      )}

      {/* Información básica */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-white">{labels.sections.basicInfo}</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Nombre */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Nombre <span className="text-red-500">*</span>
              <span className="text-xs text-slate-400 ml-2 font-normal">(máx. 50 caracteres)</span>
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
              disabled={!canEdit}
              className={`
                w-full rounded-lg border
                border-slate-700 bg-slate-800/50
                px-4 py-3 text-white
                placeholder:text-slate-500
                focus:border-primary focus:ring-1 focus:ring-primary
                transition-colors
                ${!canEdit ? "cursor-not-allowed opacity-60" : ""}
                ${errors.name ? "border-red-500" : ""}
              `}
            />
            {errors.name && (
              <span className="text-xs text-red-400 mt-1 block">{errors.name}</span>
            )}
            <span className="text-xs text-slate-400 mt-1 block">
              {formData.name.length}/50
            </span>
          </div>

          {/* Código */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Código <span className="text-xs text-slate-400 ml-2">(formato: XXX-XXX)</span>
            </label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => {
                const formatted = formatCode(e.target.value);
                setFormData((prev) => ({ ...prev, code: formatted }));
              }}
              disabled={!canEdit}
              maxLength={7}
              className={`
                w-full rounded-lg border
                border-slate-700 bg-slate-800/50
                px-4 py-3 text-white uppercase
                placeholder:text-slate-500
                focus:border-primary focus:ring-1 focus:ring-primary
                transition-colors
                ${!canEdit ? "cursor-not-allowed opacity-60" : ""}
                ${errors.code ? "border-red-500" : ""}
              `}
            />
            {errors.code && (
              <span className="text-xs text-red-400 mt-1 block">{errors.code}</span>
            )}
          </div>
        </div>

        {/* Periodo */}
        <div>
          <label className="block text-sm font-medium text-white mb-2">
            Período <span className="text-red-500">*</span>
          </label>
          <Dropdown
            options={periodOptions}
            value={formData.periodId}
            onChange={(value) => setFormData((prev) => ({ ...prev, periodId: value }))}
            disabled={!canEdit}
            className="w-full"
          />
          {errors.periodId && (
            <span className="text-xs text-red-400 mt-1 block">{errors.periodId}</span>
          )}
        </div>

        {/* Descripción */}
        <div>
          <Textarea
            label="Descripción"
            value={formData.description}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, description: e.target.value }))
            }
            disabled={!canEdit}
            placeholder="Descripción del curso..."
            rows={4}
          />
        </div>
      </div>

      {/* Acceso y visibilidad */}
      {canEdit && (
        <div className="space-y-6 pt-6 border-t border-slate-700">
          <h3 className="text-lg font-semibold text-white">Acceso y visibilidad</h3>

          {/* Tipo de curso */}
          <div>
            <label className="block text-sm font-medium text-white mb-3">Tipo de curso</label>
            <div className="grid grid-cols-2 gap-3">
              <label className="cursor-pointer relative">
                <input
                  type="radio"
                  name="courseType"
                  checked={!formData.isPublic}
                  onChange={() => setFormData((prev) => ({ ...prev, isPublic: false }))}
                  className="peer sr-only"
                />
                <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-4 flex flex-col gap-2 hover:bg-slate-800 peer-checked:border-primary peer-checked:bg-primary/10 transition-all">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-slate-400 peer-checked:text-primary" />
                    <span className="text-sm font-medium text-white peer-checked:text-primary">
                      Privado
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">
                    Solo miembros con enlace de invitación
                  </span>
                </div>
              </label>
              <label className="cursor-pointer relative">
                <input
                  type="radio"
                  name="courseType"
                  checked={formData.isPublic}
                  onChange={() => setFormData((prev) => ({ ...prev, isPublic: true }))}
                  className="peer sr-only"
                />
                <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-4 flex flex-col gap-2 hover:bg-slate-800 peer-checked:border-primary peer-checked:bg-primary/10 transition-all">
                  <div className="flex items-center gap-2">
                    <Globe2 className="w-4 h-4 text-slate-400 peer-checked:text-primary" />
                    <span className="text-sm font-medium text-white peer-checked:text-primary">
                      Público
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">
                    Cualquiera con el código puede unirse
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* Código de invitación - Solo para cursos públicos */}
          {formData.isPublic && (
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Código de invitación
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={formData.invitationCode}
                    readOnly
                    className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3 pr-10 text-white cursor-not-allowed"
                  />
                  {formData.invitationCode && (
                    <button
                      type="button"
                      onClick={handleCopyInvitationCode}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md hover:bg-slate-700 transition-colors"
                    >
                      {isCopied ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                  )}
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={generateInvitationCode}
                  disabled={isGeneratingCode}
                >
                  {isGeneratingCode ? "Generando..." : "Generar código"}
                </Button>
              </div>
              {codeMessage && (
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  {codeMessage}
                </p>
              )}
            </div>
          )}

          {/* Enlace de invitación - Solo para cursos privados */}
          {!formData.isPublic && (
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Enlace de invitación
              </label>
              <p className="text-xs text-slate-400 mb-3">
                Comparte este enlace para invitar integrantes al curso
              </p>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={invitationLink || ""}
                    readOnly
                    placeholder="Genera un enlace de invitación"
                    className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3 pr-10 text-white cursor-not-allowed"
                  />
                  {invitationLink && (
                    <button
                      type="button"
                      onClick={handleCopyInvitationLink}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md hover:bg-slate-700 transition-colors"
                    >
                      {isLinkCopied ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                  )}
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleGenerateInvitationLink}
                  disabled={isGeneratingLink}
                >
                  {isGeneratingLink ? "Generando..." : invitationLink ? "Regenerar" : "Generar"}
                </Button>
              </div>
              {linkMessage && (
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" />
                  {linkMessage}
                </p>
              )}
            </div>
          )}

          {/* Color */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Color <span className="text-xs text-slate-400">(opcional)</span>
            </label>
            <div className="grid grid-cols-9 gap-2">
              {colorOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, color: option.value }))}
                  className={`
                    aspect-square rounded-lg border-2 transition-all
                    ${formData.color === option.value ? "border-primary scale-110 ring-2 ring-primary/50" : "border-slate-600"}
                    hover:scale-105
                  `}
                  style={{ backgroundColor: option.color }}
                />
              ))}
              <label className="relative aspect-square rounded-lg border-2 flex items-center justify-center cursor-pointer transition-all border-dashed border-slate-600 hover:scale-105 bg-slate-800/50">
                <Palette className="w-5 h-5 text-slate-400" />
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => {
                    setCustomColor(e.target.value);
                    setFormData((prev) => ({ ...prev, color: e.target.value }));
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </label>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <input
                type="text"
                value={formData.color}
                onChange={(e) => {
                  let value = e.target.value.trim();
                  if (value && !value.startsWith("#")) {
                    value = `#${value}`;
                  }
                  if (value.length > 7) {
                    value = value.substring(0, 7);
                  }
                  setCustomColor(value);
                  setFormData((prev) => ({ ...prev, color: value }));
                  if (value.length === 7) {
                    const hexPattern = /^#[0-9A-Fa-f]{6}$/;
                    if (!hexPattern.test(value)) {
                      setColorError("Formato inválido. Usa formato #RRGGBB");
                    } else {
                      setColorError(null);
                    }
                  }
                }}
                placeholder="#7c3bed"
                maxLength={7}
                className={`w-32 rounded-lg border ${colorError ? "border-red-500" : "border-slate-700"} bg-slate-800/50 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-primary focus:ring-1 focus:ring-primary transition-colors uppercase`}
              />
              <span className="text-xs text-slate-400">También puedes pegar un código HEX.</span>
            </div>
            {colorError && (
              <span className="text-xs text-red-400 mt-1 block">{colorError}</span>
            )}
          </div>

          {/* Icono */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Icono <span className="text-xs text-slate-400">(opcional)</span>
            </label>
            <div className="grid grid-cols-9 gap-2">
              {iconOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, icon: option.value }))}
                    className={`
                      aspect-square rounded-lg border-2 transition-all flex items-center justify-center
                      ${formData.icon === option.value ? "border-primary scale-110 ring-2 ring-primary/50 bg-primary/10" : "border-slate-600 bg-slate-800/50"}
                      hover:scale-105
                    `}
                  >
                    <Icon className="w-5 h-5" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Botón guardar */}
          <div className="flex justify-end">
            <Button
              type="button"
              variant="primary"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? "Guardando..." : labels.edit.save}
            </Button>
          </div>
        </div>
      )}

      {/* Zona de peligro */}
      <div className="space-y-6 pt-6 border-t border-slate-700">
        <h3 className="text-lg font-semibold text-white">{labels.sections.danger}</h3>

        <div className="space-y-4">
          {/* Botón abandonar curso */}
          <div className="p-4 bg-slate-800/50 border border-slate-700 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium text-white mb-1">
                  {labels.leave.button}
                </h4>
                <p className="text-xs text-slate-400">
                  Abandona este curso. Perderás acceso a todos los materiales y actividades.
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={handleLeaveClick}
                disabled={isLeaving}
              >
                {isLeaving ? "Abandonando..." : labels.leave.button}
              </Button>
            </div>
          </div>

          {/* Botón eliminar curso (solo admin) */}
          {isAdmin && (
            <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium text-red-400 mb-1">
                    {labels.delete.button}
                  </h4>
                  <p className="text-xs text-red-300/80">
                    Elimina permanentemente este curso y todos sus datos. Esta acción no se puede deshacer.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleDeleteClick}
                  disabled={isDeleting}
                  className="border-red-800 text-red-400 hover:bg-red-900/30"
                >
                  {isDeleting ? "Eliminando..." : labels.delete.button}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal de advertencia para admin al abandonar */}
      <Modal
        isOpen={showAdminWarningModal}
        onClose={() => setShowAdminWarningModal(false)}
        title={labels.leave.adminWarning.title}
        maxWidth="md"
        footer={
          <div className="flex gap-3 justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowAdminWarningModal(false)}
            >
              {labels.leave.adminWarning.cancel}
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleConfirmLeave}
              disabled={isLeaving}
            >
              {isLeaving ? "Abandonando..." : labels.leave.adminWarning.confirm}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 bg-yellow-900/20 border border-yellow-800 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
            <div className="space-y-2">
              <p className="text-sm text-yellow-200">{labels.leave.adminWarning.message}</p>
              <pre className="text-xs text-yellow-300/80 whitespace-pre-wrap font-sans">
                {labels.leave.adminWarning.priority}
              </pre>
              <p className="text-xs text-yellow-300/80">{labels.leave.adminWarning.note}</p>
            </div>
          </div>
        </div>
      </Modal>

      {/* Modal de confirmación para abandonar */}
      <Modal
        isOpen={showLeaveModal}
        onClose={() => setShowLeaveModal(false)}
        title={labels.leave.confirmTitle}
        maxWidth="md"
        footer={
          <div className="flex gap-3 justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowLeaveModal(false)}
            >
              {labels.leave.cancelButton}
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleConfirmLeave}
              disabled={isLeaving}
            >
              {isLeaving ? "Abandonando..." : labels.leave.confirmButton}
            </Button>
          </div>
        }
      >
        <p className="text-slate-300">{labels.leave.confirmMessage}</p>
      </Modal>

      {/* Modal de confirmación para eliminar */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title={labels.delete.confirmTitle}
        maxWidth="md"
        footer={
          <div className="flex gap-3 justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowDeleteModal(false)}
            >
              {labels.delete.cancelButton}
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 border-red-600"
            >
              {isDeleting ? "Eliminando..." : labels.delete.confirmButton}
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <p className="text-slate-300">{labels.delete.confirmMessage}</p>
          <p className="text-sm text-red-400 font-medium">{labels.delete.warning}</p>
        </div>
      </Modal>
    </div>
  );
}

