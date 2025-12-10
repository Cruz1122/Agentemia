"use client";

import { Search, Filter, UserPlus } from "lucide-react";
import { courseLabels } from "@/labels/course";
import { useCourseTheme } from "@/contexts/CourseThemeContext";

interface MembersSearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onFilterClick?: () => void;
  onInviteClick?: () => void;
}

export function MembersSearchBar({
  searchQuery,
  onSearchChange,
  onFilterClick,
  onInviteClick,
}: MembersSearchBarProps) {
  const { color } = useCourseTheme();
  const courseColor = color || "#6366f1"; // Fallback a primary

  return (
    <div
      className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4 p-4 sm:p-5 rounded-xl transition-colors"
      style={{
        background: color
          ? `linear-gradient(135deg, ${color}10 0%, #2e2839 100%)`
          : "#2e2839",
        borderColor: color ? `${color}40` : "#443b54",
        borderWidth: "1px",
      }}
    >
      <div className="relative w-full sm:w-96 group flex-1">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 transition-colors w-4 h-4 sm:w-5 sm:h-5"
          style={{
            color: "#a79db9",
          }}
        />
        <input
          type="text"
          className="w-full bg-[#131118] border rounded-lg pl-9 sm:pl-10 pr-4 py-2.5 text-white placeholder-[#a79db9] focus:outline-none focus:ring-1 transition-all text-sm"
          style={{
            borderColor: "#443b54",
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = courseColor;
            e.currentTarget.style.boxShadow = `0 0 0 1px ${courseColor}50`;
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = "#443b54";
            e.currentTarget.style.boxShadow = "none";
          }}
          placeholder={courseLabels.members.searchPlaceholder}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <div className="flex gap-2 sm:gap-3 w-full sm:w-auto">
        {onFilterClick && (
          <button
            onClick={onFilterClick}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-white transition-colors text-sm font-medium"
            style={{
              backgroundColor: color ? `${color}08` : "#1e1b29",
              borderColor: color ? `${color}40` : "#443b54",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = color ? `${color}15` : "#2e2839";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = color ? `${color}08` : "#1e1b29";
            }}
          >
            <Filter className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">{courseLabels.members.filterButton}</span>
            <span className="sm:hidden">Filtrar</span>
          </button>
        )}
        {onInviteClick && (
          <button
            onClick={onInviteClick}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg text-white text-sm font-semibold transition-all shadow-lg"
            style={{
              backgroundColor: courseColor,
              boxShadow: `0 10px 15px -3px ${courseColor}25`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = "0.9";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = "1";
            }}
          >
            <UserPlus className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">{courseLabels.members.inviteButton}</span>
            <span className="sm:hidden">Invitar</span>
          </button>
        )}
      </div>
    </div>
  );
}

