"use client";

import {
  User,
  Shield,
  ShieldCheck,
  LucideIcon,
  BookOpen,
  Cpu,
  FlaskConical,
  Calculator,
  Palette,
  Globe2,
  Sparkles,
  Rocket,
  Settings,
  ChevronLeft,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { homeLabels } from "@/labels/home";
import { courseLabels } from "@/labels/course";

type UserRole = "user" | "moderator" | "admin";

interface CourseHeaderProps {
  name: string;
  code?: string;
  period: string;
  userRole: UserRole;
  status?: "active" | "inactive";
  onViewDetails?: () => void;
  color?: string | null;
  icon?: string | null;
}

const getRoleIcon = (role: UserRole): LucideIcon => {
  switch (role) {
    case "admin":
      return ShieldCheck;
    case "moderator":
      return Shield;
    case "user":
      return User;
    default:
      return User;
  }
};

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

export function CourseHeader({
  name,
  code,
  period,
  userRole,
  status = "active",
  onViewDetails,
  color,
  icon,
}: Readonly<CourseHeaderProps>) {
  const getRoleLabel = (role: UserRole) => {
    return homeLabels.membershipRoles[role] || role;
  };

  const roleLabel = getRoleLabel(userRole);
  const safeColor = color || "#6d28d9";
  const headerBackground = `linear-gradient(135deg, ${safeColor} 0%, ${safeColor}e6 50%, #0f172a 100%)`;
  const softAccent = `${safeColor}26`; // ~15% alpha
  const waterMarkColor = `${safeColor}1a`; // ~10% alpha
  const WatermarkIcon = (icon && courseIcons[icon]) ? courseIcons[icon] : BookOpen;
  const router = useRouter();

  const handleBackClick = () => {
    router.push("/");
  };

  return (
    <div
      className="relative isolate overflow-hidden pt-8 sm:pt-12 lg:pt-16 pb-6 sm:pb-8 lg:pb-10 px-4 sm:px-6 lg:px-8"
      style={{ background: headerBackground }}
    >
      <div className="absolute inset-0 opacity-40 bg-gradient-to-br from-black/40 via-transparent to-black/60 pointer-events-none" />
      <div className="absolute -right-6 sm:-right-10 top-2 sm:top-4 h-full flex items-start pointer-events-none">
        <WatermarkIcon className="w-40 h-40 sm:w-52 sm:h-52" strokeWidth={1} style={{ color: waterMarkColor }} />
      </div>

      <div className="relative flex flex-col gap-4 sm:gap-6 max-w-[1200px] mx-auto pb-2 sm:pb-4">
        {/* Title & Meta Row */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 sm:gap-6">
          <div className="flex flex-col gap-2 sm:gap-3">
            <div className="flex items-center gap-3">
              {/* Back Button - Subtle */}
              <button
                onClick={handleBackClick}
                className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-md text-white/60 hover:text-white hover:bg-white/5 transition-all -ml-1 sm:-ml-2"
                aria-label="Volver al inicio"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <div
                className="flex items-center justify-center h-12 w-12 rounded-xl border border-white/10 shadow-inner"
                style={{ backgroundColor: softAccent }}
                aria-hidden
              >
                <WatermarkIcon className="text-white" size={24} strokeWidth={1.75} />
              </div>
              <h1 className="text-white text-2xl sm:text-3xl md:text-4xl font-black leading-tight tracking-tight">
                {name}
              </h1>
            </div>
            {status === "inactive" && (
              <span className="text-xs text-white/70">
                {courseLabels.header.inactive}
              </span>
            )}
          </div>
          {onViewDetails && (
            <button
              onClick={onViewDetails}
              className="flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg h-9 sm:h-10 px-3 sm:px-4 bg-white/10 hover:bg-white/15 text-white gap-2 text-xs sm:text-sm font-semibold transition-all border border-white/20"
            >
              <span className="material-symbols-outlined text-[18px] sm:text-[20px]">info</span>
              <span className="truncate hidden sm:inline">Ver detalles de la materia</span>
              <span className="truncate sm:hidden">Detalles</span>
            </button>
          )}
        </div>

        {/* Chips Row */}
        <div className="flex gap-2 sm:gap-3 flex-wrap pb-0">
          {/* Rol */}
          <div className="flex h-7 sm:h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg border border-white/20 bg-white/10 pl-2 pr-2.5 sm:pr-3 backdrop-blur">
            {userRole === "admin" && <ShieldCheck className="text-white" size={16} />}
            {userRole === "moderator" && <Shield className="text-white" size={16} />}
            {userRole === "user" && <User className="text-white" size={16} />}
            <p className="text-white text-xs font-medium leading-normal">{roleLabel}</p>
          </div>
          {/* Código */}
          {code && (
            <div className="flex h-7 sm:h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg border border-white/20 bg-white/10 pl-2 pr-2.5 sm:pr-3 backdrop-blur">
              <p className="text-white text-xs font-medium leading-normal uppercase tracking-wider">{code}</p>
            </div>
          )}
          {/* Período */}
          <div className="flex h-7 sm:h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg border border-white/20 bg-white/10 pl-2 pr-2.5 sm:pr-3 backdrop-blur">
            <p className="text-white text-xs font-medium leading-normal">{courseLabels.header.period}: {period}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

