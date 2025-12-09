"use client";

import { useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { UserContext } from "@/context/UserContext";
import { 
  Home, 
  Calendar, 
  BarChart3, 
  Settings, 
  LogOut,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SidebarContext } from "./SidebarContext";
import { sidebarLabels } from "@/labels";
import { logout } from "@/lib/api/auth";

interface NavItem {
  label: string;
  href: string;
  icon: typeof Home;
}

const navItems: NavItem[] = [
  { label: sidebarLabels.nav.home, href: "/", icon: Home },
  { label: sidebarLabels.nav.calendar, href: "/calendar", icon: Calendar },
  { label: sidebarLabels.nav.stats, href: "/stats", icon: BarChart3 },
  { label: sidebarLabels.nav.settings, href: "/settings", icon: Settings },
];

export function Sidebar() {
  const sidebarContext = useContext(SidebarContext);
  if (!sidebarContext) {
    throw new Error("Sidebar must be used within SidebarProvider");
  }
  const { isOpen, isCollapsed, toggle, toggleCollapse } = sidebarContext;
  const pathname = usePathname();
  const context = useContext(UserContext);
  const user = context?.user;
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    
    setIsLoggingOut(true);
    try {
      await logout();
      router.push("/login");
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      {/* Overlay para mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={toggle}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full z-50
          bg-surface-dark border-r border-border-dark
          transition-all duration-300 ease-in-out
          flex flex-col
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
          ${isCollapsed ? "w-16" : "w-64"}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border-dark">
          {isCollapsed ? (
            <button
              onClick={toggleCollapse}
              className="hidden lg:flex w-full justify-center text-text-secondary hover:text-white transition-colors p-1"
              aria-label={sidebarLabels.actions.expand}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <>
              <h2 className="text-white text-lg font-bold leading-tight tracking-[-0.015em] whitespace-nowrap">
                {sidebarLabels.appName}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleCollapse}
                  className="hidden lg:flex text-text-secondary hover:text-white transition-colors p-1"
                  aria-label={sidebarLabels.actions.collapse}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={toggle}
                  className="lg:hidden text-text-secondary hover:text-white transition-colors p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="flex flex-col gap-2">
            {navItems.map((item, index) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <li key={`${item.href}-${index}-${item.label}`}>
                  <Link
                    href={item.href}
                    className={`
                      flex items-center rounded-lg h-11
                      transition-all duration-200 ease-in-out
                      ${isCollapsed ? "justify-center px-4" : "gap-3 px-4"}
                      ${
                        isActive
                          ? "bg-primary/10 text-primary border border-primary/20"
                          : "text-text-secondary hover:bg-surface-dark/50 hover:text-white"
                      }
                    `}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <Icon className="w-5 h-5 shrink-0 transition-all duration-200" />
                    {!isCollapsed && (
                      <span className="font-medium whitespace-nowrap transition-opacity duration-200">
                        {item.label}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer - User info */}
        {user && (
          <div className="p-4 border-t border-border-dark">
            {!isCollapsed && (
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="size-10 rounded-full flex items-center justify-center text-white text-sm font-bold ring-2 ring-border-dark shrink-0"
                  style={{ backgroundColor: "#7c3bed" }}
                >
                  {user.name?.[0]?.toUpperCase() || user.email[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">
                    {user.name || user.email}
                  </p>
                  <p className="text-text-secondary text-xs truncate">
                    {user.email}
                  </p>
                </div>
              </div>
            )}
            {isCollapsed && (
              <div className="flex justify-center mb-3">
                <div
                  className="size-10 rounded-full flex items-center justify-center text-white text-sm font-bold ring-2 ring-border-dark"
                  style={{ backgroundColor: "#7c3bed" }}
                  title={user.name || user.email}
                >
                  {user.name?.[0]?.toUpperCase() || user.email[0]?.toUpperCase()}
                </div>
              </div>
            )}
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className={`
                flex items-center w-full rounded-lg h-11
                text-text-secondary hover:text-white hover:bg-surface-dark/50
                transition-all duration-200 ease-in-out
                disabled:opacity-50 disabled:cursor-not-allowed
                ${isCollapsed ? "justify-center px-4" : "gap-3 px-4"}
              `}
              title={isCollapsed ? sidebarLabels.actions.logout : undefined}
            >
              {isLoggingOut ? (
                <Loader2 className="w-5 h-5 shrink-0 animate-spin transition-all duration-200" />
              ) : (
                <LogOut className="w-5 h-5 shrink-0 transition-all duration-200" />
              )}
              {!isCollapsed && (
                <span className="text-sm font-medium transition-opacity duration-200">
                  {sidebarLabels.actions.logout}
                </span>
              )}
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

