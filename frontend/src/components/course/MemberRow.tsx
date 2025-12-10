"use client";

import { MoreVertical, Settings } from "lucide-react";
import { CourseMemberResponse } from "@/lib/api/courses";
import { getInitials, getAvatarColor, formatRelativeTime } from "@/utils/memberUtils";
import { MemberStatusBadge } from "./MemberStatusBadge";
import { courseLabels } from "@/labels/course";
import { useCourseTheme } from "@/contexts/CourseThemeContext";

interface MemberRowProps {
  member: CourseMemberResponse;
  isCurrentUser?: boolean;
  currentUserId?: string;
  onActionClick?: (member: CourseMemberResponse) => void;
  showActions?: boolean;
}

export function MemberRow({
  member,
  isCurrentUser = false,
  currentUserId,
  onActionClick,
  showActions = true,
}: MemberRowProps) {
  const initials = getInitials(member.name);
  const avatarColor = getAvatarColor(initials);
  const isUser = currentUserId === member.user_id;

  const getRoleLabel = () => {
    if (member.role === "admin") return courseLabels.members.roles.admin;
    if (member.role === "moderator") return courseLabels.members.roles.moderator;
    return courseLabels.members.roles.user;
  };

  const { color } = useCourseTheme();
  const courseColor = color || "#6366f1"; // Fallback a primary

  const getRoleBadge = () => {
    if (member.role === "admin" || member.role === "moderator") {
      return (
        <span
          className="px-2 py-0.5 rounded text-[10px] font-bold border"
          style={{
            backgroundColor: color ? `${color}20` : "rgba(99, 102, 241, 0.2)",
            color: courseColor,
            borderColor: color ? `${color}30` : "rgba(99, 102, 241, 0.3)",
          }}
        >
          {getRoleLabel()}
        </span>
      );
    }
    return null;
  };

  return (
    <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#443b54]/50 last:border-0 hover:bg-[#362f43] transition-colors group">
      <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
        <div
          className={`size-10 sm:size-12 rounded-full ${avatarColor} flex items-center justify-center text-white font-bold text-sm sm:text-base ring-2 ring-[#443b54] flex-shrink-0`}
        >
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-white font-bold text-sm sm:text-base truncate">
              {isUser || isCurrentUser ? `Tú (${member.name})` : member.name}
            </h4>
            {getRoleBadge()}
          </div>
          <p className="text-[#a79db9] text-xs sm:text-sm mt-0.5 truncate">{member.email}</p>
        </div>
      </div>
      <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 w-full sm:w-auto">
        <span className="text-xs font-medium text-[#a79db9] bg-[#1e1b29] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg border border-[#443b54] whitespace-nowrap">
          {member.role === "admin" || member.role === "moderator"
            ? courseLabels.members.roles.professor
            : courseLabels.members.roles.user}
        </span>
        {showActions && (
          <div className="flex items-center gap-2">
            {onActionClick && (
              <button
                onClick={() => onActionClick(member)}
                className="size-8 sm:size-9 flex items-center justify-center rounded-lg hover:bg-[#443b54] text-[#a79db9] hover:text-white transition-colors flex-shrink-0"
                title="Acciones"
              >
                <MoreVertical className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

