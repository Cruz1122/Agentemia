"use client";

import { User, Shield, ShieldCheck, LucideIcon } from "lucide-react";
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

export function CourseHeader({
  name,
  code,
  period,
  userRole,
  status = "active",
  onViewDetails,
}: Readonly<CourseHeaderProps>) {
  const getRoleLabel = (role: UserRole) => {
    return homeLabels.membershipRoles[role] || role;
  };

  const roleLabel = getRoleLabel(userRole);

  return (
    <div className="pt-6 sm:pt-8 pb-0 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:gap-6 max-w-[1200px] mx-auto pb-0">
        {/* Title & Meta Row */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 sm:gap-6">
          <div className="flex flex-col gap-2 sm:gap-3">
            <h1 className="text-white text-2xl sm:text-3xl md:text-4xl font-black leading-tight tracking-tight">
              {name}
            </h1>
          </div>
          {onViewDetails && (
            <button
              onClick={onViewDetails}
              className="flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg h-9 sm:h-10 px-3 sm:px-4 bg-[#2e2839] hover:bg-[#362f43] text-white gap-2 text-xs sm:text-sm font-semibold transition-all border border-[#443b54] hover:border-primary/30"
            >
              <span className="material-symbols-outlined text-[18px] sm:text-[20px]">info</span>
              <span className="truncate hidden sm:inline">Ver detalles de la materia</span>
              <span className="truncate sm:hidden">Detalles</span>
            </button>
          )}
        </div>

        {/* Chips Row */}
        <div className="flex gap-2 sm:gap-3 flex-wrap pb-0 mb-0">
          {/* Rol */}
          <div className="flex h-7 sm:h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-[#2e2839] border border-[#443b54] pl-2 pr-2.5 sm:pr-3 hover:border-primary/30 transition-colors">
            {userRole === "admin" && <ShieldCheck className="text-primary" size={16} />}
            {userRole === "moderator" && <Shield className="text-primary" size={16} />}
            {userRole === "user" && <User className="text-primary" size={16} />}
            <p className="text-white text-xs font-medium leading-normal">{roleLabel}</p>
          </div>
          {/* Código */}
          {code && (
            <div className="flex h-7 sm:h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-[#2e2839] border border-[#443b54] pl-2 pr-2.5 sm:pr-3 hover:border-primary/30 transition-colors">
              <p className="text-white text-xs font-medium leading-normal uppercase tracking-wider">{code}</p>
            </div>
          )}
          {/* Período */}
          <div className="flex h-7 sm:h-8 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-[#2e2839] border border-[#443b54] pl-2 pr-2.5 sm:pr-3 hover:border-primary/30 transition-colors">
            <p className="text-white text-xs font-medium leading-normal">{courseLabels.header.period}: {period}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

