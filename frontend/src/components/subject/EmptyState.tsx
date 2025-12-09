"use client";

import { FolderOpen } from "lucide-react";
import { homeLabels } from "@/labels/home";

interface EmptyStateProps {
  onCreateClick?: () => void;
  onJoinClick?: () => void;
}

export function EmptyState({ onCreateClick, onJoinClick }: EmptyStateProps) {
  return (
    <div className="flex flex-col flex-1 items-center justify-center px-4 py-12 md:py-20 min-h-[400px]">
      <div className="flex flex-col items-center gap-8 max-w-[480px]">
        {/* Illustration Area */}
        <div className="relative flex items-center justify-center w-full max-w-[280px] aspect-[4/3]">
          {/* Abstract Graphic Background */}
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent rounded-full blur-3xl opacity-60"></div>
          {/* Icon Illustration */}
          <div className="relative z-10 flex flex-col items-center justify-center">
            <FolderOpen className="text-primary/80 w-[120px] h-[120px]" strokeWidth={1.5} />
          </div>
        </div>

        {/* Text Content */}
        <div className="flex flex-col items-center gap-3 text-center">
          <h3 className="text-white text-xl md:text-2xl font-bold leading-tight tracking-tight">
            {homeLabels.emptyState.title}
          </h3>
          <p className="text-text-secondary text-sm md:text-base font-normal leading-relaxed max-w-sm">
            {homeLabels.emptyState.description}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto mt-2">
          <button
            onClick={onCreateClick}
            className="flex w-full sm:w-auto min-w-[160px] cursor-pointer items-center justify-center rounded-xl h-12 px-6 bg-primary hover:bg-primary-hover text-white text-sm font-bold leading-normal tracking-[0.015em] transition-all shadow-lg shadow-primary/30"
          >
            <span className="truncate">{homeLabels.emptyState.createButton}</span>
          </button>
          <button
            onClick={onJoinClick}
            className="flex w-full sm:w-auto min-w-[160px] cursor-pointer items-center justify-center rounded-xl h-12 px-6 bg-surface-dark hover:bg-[#3d354b] text-white text-sm font-bold leading-normal tracking-[0.015em] transition-all border border-border-dark hover:border-[#4a415a]"
          >
            <span className="truncate">{homeLabels.emptyState.joinButton}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

