"use client";

import { getStatusBadgeColor } from "@/utils/memberUtils";
import { courseLabels } from "@/labels/course";

interface MemberStatusBadgeProps {
  status: "active" | "inactive";
  showDot?: boolean;
}

export function MemberStatusBadge({ status, showDot = true }: MemberStatusBadgeProps) {
  const colors = getStatusBadgeColor(status);
  const label = courseLabels.members.status[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${colors.bg} ${colors.text} text-xs font-medium border ${colors.border}`}
    >
      {showDot && <span className={`size-1.5 rounded-full ${colors.dot}`}></span>}
      {label}
    </span>
  );
}

