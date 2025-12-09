"use client";

import { Subject, SubjectStatus, SubjectRole } from "@/types/subject";
import { 
  User, 
  Calendar, 
  FileText, 
  Code, 
  AlertTriangle, 
  Mic,
  BookOpen,
  Cpu,
  FlaskConical,
  Calculator,
  Palette,
  Globe2,
  Sparkles,
  Rocket,
  Settings,
  LucideIcon,
  MoreVertical,
  Edit
} from "lucide-react";
import { homeLabels } from "@/labels/home";
import { useState, useRef, useEffect } from "react";

interface SubjectCardProps {
  subject: Subject;
  onClick?: () => void;
  onEdit?: (subject: Subject) => void;
}

const statusConfig: Record<
  SubjectStatus,
  { label: string; className: string; progressColor: string }
> = {
  active: {
    label: homeLabels.status.active,
    className: "bg-green-500/10 text-green-400 border-green-500/20",
    progressColor: "bg-primary",
  },
  pending: {
    label: homeLabels.status.pending,
    className: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    progressColor: "bg-yellow-500",
  },
  delayed: {
    label: homeLabels.status.delayed,
    className: "bg-red-500/10 text-red-400 border-red-500/20",
    progressColor: "bg-red-500",
  },
};

const roleLabels: Record<SubjectRole, string> = {
  student: homeLabels.roles.student,
  listener: homeLabels.roles.listener,
  assistant: homeLabels.roles.assistant,
};

const membershipRoleLabels: Record<string, string> = {
  user: homeLabels.membershipRoles.user,
  moderator: homeLabels.membershipRoles.moderator,
  admin: homeLabels.membershipRoles.admin,
};

const eventIcons: Record<string, { icon: typeof Calendar; label: string }> = {
  exam: { icon: Calendar, label: homeLabels.events.exam },
  assignment: { icon: FileText, label: homeLabels.events.assignment },
  lab: { icon: Code, label: homeLabels.events.lab },
  oral: { icon: Mic, label: homeLabels.events.oral },
  warning: { icon: AlertTriangle, label: homeLabels.events.warning },
  event: { icon: Calendar, label: homeLabels.events.event },
};

// Mapeo de iconos del curso
const courseIcons: Record<string, LucideIcon> = {
  "book-open": BookOpen,
  "cpu": Cpu,
  "flask": FlaskConical,
  "calculator": Calculator,
  "palette": Palette,
  "globe": Globe2,
  "sparkles": Sparkles,
  "rocket": Rocket,
  "settings": Settings,
};

export function SubjectCard({ subject, onClick, onEdit }: Readonly<SubjectCardProps>) {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  
  // Mapear el status de membresía a status de UI
  const displayStatus: SubjectStatus = 
    subject.status === "active" ? "active" : "pending";
  
  const status = statusConfig[displayStatus];
  const eventConfig = subject.nextEvent
    ? eventIcons[subject.nextEvent.type] || eventIcons.event
    : null;
  const EventIcon = eventConfig?.icon || Calendar;
  
  const progress = subject.progress ?? 0;
  const professor = subject.professor || "Sin asignar";
  
  // Usar el rol de membresía directamente del backend
  const roleLabel = membershipRoleLabels[subject.role] || subject.role;
  
  // Obtener icono y color personalizados
  const CourseIcon = subject.icon && courseIcons[subject.icon] 
    ? courseIcons[subject.icon] 
    : BookOpen; // Icono por defecto
  const iconBgColor = subject.color ? `${subject.color}20` : "bg-primary/10";
  const iconColor = subject.color || "#6366f1";

  // Verificar si el usuario puede editar (admin o moderator)
  const canEdit = subject.role === "admin" || subject.role === "moderator";

  // Cerrar menú al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };

    if (showMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showMenu]);

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    if (onEdit) {
      onEdit(subject);
    }
  };

  const handleCardClick = () => {
    if (onClick) {
      onClick();
    }
  };

  const handleCardKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleCardClick();
    }
  };

  return (
    <div
      className="group flex flex-col gap-5 rounded-xl bg-surface-dark p-5 border transition-all duration-300 hover:shadow-lg cursor-pointer min-h-[280px] relative overflow-hidden"
      style={{
        borderColor: subject.color ? `${subject.color}40` : undefined,
      }}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      role="button"
      tabIndex={onClick ? 0 : -1}
      aria-label={`Materia ${subject.name}`}
    >
      {/* Accent bar superior con color personalizado */}
      {subject.color && (
        <div 
          className="absolute top-0 left-0 right-0 h-1"
          style={{ backgroundColor: subject.color }}
        />
      )}
      {/* Header */}
      <div className="flex justify-between items-start gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {/* Icono personalizado */}
          <div 
            className="size-12 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110"
            style={{ 
              backgroundColor: iconBgColor,
              color: iconColor
            }}
          >
            <CourseIcon className="w-6 h-6" style={{ color: iconColor }} />
          </div>
          <div className="flex flex-col gap-1 flex-1 min-w-0 pr-2">
            <h3 className="text-lg font-bold text-white transition-colors truncate">
              {subject.name}
            </h3>
            <div className="flex items-center gap-2 text-xs font-medium text-text-secondary flex-wrap">
              <span className="uppercase tracking-wider">{subject.code}</span>
              <span className="w-1 h-1 rounded-full bg-text-secondary"></span>
              <span>{roleLabel}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`text-xs font-bold px-2.5 py-1 rounded-full border ${status.className}`}
          >
            {status.label}
          </span>
          {canEdit && (
            <div className="relative" ref={menuRef}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="p-1.5 rounded-lg hover:bg-background-dark transition-colors"
                aria-label="Opciones de la materia"
              >
                <MoreVertical className="w-4 h-4 text-text-secondary" />
              </button>
              {showMenu && (
                <div className="absolute right-0 top-full mt-1 bg-surface-dark border border-border-dark rounded-lg shadow-lg z-10 min-w-[160px]">
                  <button
                    onClick={handleEditClick}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-white hover:bg-background-dark transition-colors first:rounded-t-lg last:rounded-b-lg"
                  >
                    <Edit className="w-4 h-4" />
                    Editar materia
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="flex items-center gap-2 text-sm text-text-secondary">
        <div className="size-8 rounded-full bg-background-dark flex items-center justify-center border border-border-dark">
          <User className="w-4 h-4" />
        </div>
        <span>{professor}</span>
      </div>

      {/* Progress */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-xs font-medium text-text-secondary">
          <span>{homeLabels.subjectCard.progress}</span>
          <span className="text-white">{progress}%</span>
        </div>
        <div className="h-2 w-full bg-background-dark rounded-full overflow-hidden border border-border-dark">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ 
              width: `${progress}%`,
              backgroundColor: subject.color || undefined
            }}
          />
        </div>
      </div>

      {/* Footer / Next Event */}
      {subject.nextEvent && (
        <div className="mt-auto pt-4 border-t border-border-dark flex items-start gap-3">
          <div 
            className="p-2 rounded-lg shrink-0"
            style={{
              backgroundColor: iconBgColor,
              color: iconColor
            }}
          >
            <EventIcon className="w-5 h-5" style={{ color: iconColor }} />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-wide font-bold text-text-secondary">
              {eventConfig?.label || homeLabels.subjectCard.nextEvent}
            </span>
            <span className="text-sm font-medium text-white">
              {subject.nextEvent.title}
              {subject.nextEvent.time && ` - ${subject.nextEvent.time}`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

