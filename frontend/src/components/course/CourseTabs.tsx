"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Book, Calendar, Users, Settings } from "lucide-react";
import { courseLabels } from "@/labels/course";
import { useCourseTheme } from "@/contexts/CourseThemeContext";

interface CourseTabsProps {
  courseId: string;
  currentTab?: string;
}

const tabs = [
  { id: "home", label: courseLabels.tabs.home, icon: Home, path: "" },
  { id: "material", label: courseLabels.tabs.material, icon: Book, path: "/material" },
  { id: "events", label: courseLabels.tabs.events, icon: Calendar, path: "/events" },
  { id: "members", label: courseLabels.tabs.members, icon: Users, path: "/members" },
  { id: "settings", label: courseLabels.tabs.settings, icon: Settings, path: "/settings" },
];

export function CourseTabs({ courseId, currentTab }: CourseTabsProps) {
  const pathname = usePathname();
  const basePath = `/courses/${courseId}`;
  const { color } = useCourseTheme();
  const courseColor = color || "#6366f1"; // Fallback a primary

  // Determinar el tab activo basado en la ruta actual
  const getActiveTab = () => {
    if (currentTab) return currentTab;
    if (pathname?.endsWith("/members")) return "members";
    if (pathname?.endsWith("/material")) return "material";
    if (pathname?.endsWith("/events")) return "events";
    if (pathname?.endsWith("/settings")) return "settings";
    return "home";
  };

  const activeTab = getActiveTab();

  return (
    <div className="flex gap-4 sm:gap-6 lg:gap-8 overflow-x-auto scrollbar-hide">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        const href = `${basePath}${tab.path}`;

        return (
          <Link
            key={tab.id}
            href={href}
            className={`flex items-center justify-center gap-2 border-b-[3px] ${
              isActive
                ? "text-white"
                : "border-b-transparent text-[#a79db9] hover:text-white hover:border-b-[#443b54]"
            } pb-3 pt-3 px-1 min-w-fit transition-colors whitespace-nowrap`}
            style={{
              borderBottomColor: isActive ? courseColor : undefined,
            }}
          >
            <Icon
              className={`w-4 h-4 sm:w-5 sm:h-5`}
              style={{
                color: isActive ? courseColor : "#a79db9",
              }}
            />
            <p className="text-xs sm:text-sm font-semibold leading-normal tracking-[0.015em]">
              {tab.label}
            </p>
          </Link>
        );
      })}
    </div>
  );
}

