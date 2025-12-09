"use client";

import { useContext } from "react";
import { SidebarContext } from "./SidebarContext";

interface SidebarContentWrapperProps {
  children: React.ReactNode;
}

export function SidebarContentWrapper({ children }: SidebarContentWrapperProps) {
  const context = useContext(SidebarContext);
  const isCollapsed = context?.isCollapsed ?? false;

  return (
    <div
      className={`
        min-h-screen bg-background-light dark:bg-background-dark
        transition-all duration-300 ease-in-out
        ${isCollapsed ? "lg:pl-16" : "lg:pl-64"}
      `}
    >
      {children}
    </div>
  );
}

