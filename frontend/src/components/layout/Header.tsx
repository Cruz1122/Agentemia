"use client";

import { useContext } from "react";
import { UserContext } from "@/context/UserContext";
import { Bell, School } from "lucide-react";
import { SearchBar } from "@/components/common/SearchBar";

interface HeaderProps {
  breadcrumbs?: Array<{ label: string; href?: string }>;
  showSearch?: boolean;
}

export function Header({ breadcrumbs, showSearch = true }: HeaderProps) {
  // Usar useContext directamente para evitar el error si el provider no está disponible
  const context = useContext(UserContext);
  const user = context?.user;

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between border-b border-border-dark bg-background-dark px-6 py-3 lg:px-10">
      {/* Left: Logo */}
      <div className="flex items-center gap-3">
        <div className="size-8 text-primary flex items-center justify-center">
          <School className="w-full h-full" />
        </div>
        <h2 className="text-white text-xl font-bold leading-tight tracking-[-0.015em]">
          StudyFlow
        </h2>
      </div>

      {/* Center: Breadcrumbs (Hidden on small screens) */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <div className="hidden md:flex items-center gap-2 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          {breadcrumbs.map((crumb, index) => (
            <div key={index} className="flex items-center gap-2">
              {index > 0 && (
                <span className="text-text-secondary text-sm font-medium">/</span>
              )}
              {crumb.href ? (
                <a
                  href={crumb.href}
                  className="text-text-secondary hover:text-white transition-colors text-sm font-medium"
                >
                  {crumb.label}
                </a>
              ) : (
                <span className="text-white text-sm font-medium">{crumb.label}</span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Right: Actions & User */}
      <div className="flex items-center gap-4">
        {showSearch && (
          <div className="hidden md:block min-w-[200px] max-w-[300px]">
            <SearchBar placeholder="Buscar subjects" />
          </div>
        )}
        <button className="relative flex items-center justify-center rounded-lg size-10 text-text-secondary hover:bg-surface-dark hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500"></span>
        </button>
        {user && (
          <div
            className="bg-center bg-no-repeat bg-cover rounded-full size-9 ring-2 ring-border-dark cursor-pointer flex items-center justify-center text-white text-xs font-bold"
            style={{
              backgroundColor: "#7c3bed",
            }}
            title={user.name || user.email}
          >
            {user.name?.[0]?.toUpperCase() || user.email[0]?.toUpperCase()}
          </div>
        )}
      </div>
    </header>
  );
}

