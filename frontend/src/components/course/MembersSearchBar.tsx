"use client";

import { Search, Filter, UserPlus } from "lucide-react";
import { courseLabels } from "@/labels/course";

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
  return (
    <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 sm:gap-4 bg-[#2e2839] p-4 sm:p-5 rounded-xl border border-[#443b54] hover:border-primary/30 transition-colors">
      <div className="relative w-full sm:w-96 group flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a79db9] group-focus-within:text-primary transition-colors w-4 h-4 sm:w-5 sm:h-5" />
        <input
          type="text"
          className="w-full bg-[#131118] border border-[#443b54] rounded-lg pl-9 sm:pl-10 pr-4 py-2.5 text-white placeholder-[#a79db9] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all text-sm"
          placeholder={courseLabels.members.searchPlaceholder}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <div className="flex gap-2 sm:gap-3 w-full sm:w-auto">
        {onFilterClick && (
          <button
            onClick={onFilterClick}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#443b54] bg-[#1e1b29] text-white hover:bg-[#2e2839] hover:border-[#443b54] transition-colors text-sm font-medium"
          >
            <Filter className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">{courseLabels.members.filterButton}</span>
            <span className="sm:hidden">Filtrar</span>
          </button>
        )}
        {onInviteClick && (
          <button
            onClick={onInviteClick}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-semibold transition-all shadow-lg shadow-primary/20"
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

