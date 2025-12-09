"use client";

import { Plus } from "lucide-react";
import { homeLabels } from "@/labels/home";

interface AddSubjectCardProps {
  onClick?: () => void;
}

export function AddSubjectCard({ onClick }: AddSubjectCardProps) {
  return (
    <div
      className="group flex flex-col items-center justify-center gap-4 rounded-xl bg-surface-dark/30 p-5 border border-dashed border-border-dark hover:border-primary hover:bg-surface-dark/50 transition-all duration-300 cursor-pointer min-h-[280px]"
      onClick={onClick}
    >
      <div className="size-16 rounded-full bg-background-dark flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
        <Plus className="w-8 h-8 text-primary" />
      </div>
      <div className="text-center">
        <h3 className="text-lg font-bold text-white">{homeLabels.addCard.title}</h3>
        <p className="text-sm text-text-secondary mt-1 max-w-[200px]">
          {homeLabels.addCard.description}
        </p>
      </div>
    </div>
  );
}

