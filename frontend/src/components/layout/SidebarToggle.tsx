"use client";

import { useContext } from "react";
import { Menu } from "lucide-react";
import { SidebarContext } from "./SidebarContext";

export function SidebarToggle() {
  const sidebarContext = useContext(SidebarContext);
  if (!sidebarContext) {
    throw new Error("SidebarToggle must be used within SidebarProvider");
  }
  const { toggle } = sidebarContext;

  return (
    <button
      onClick={toggle}
      className="lg:hidden fixed top-4 left-4 z-30 p-2 rounded-lg bg-surface-dark border border-border-dark text-text-secondary hover:text-white hover:bg-surface-dark/80 transition-colors"
    >
      <Menu className="w-5 h-5" />
    </button>
  );
}


