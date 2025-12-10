"use client";

import { createContext, useContext, ReactNode } from "react";

interface CourseThemeContextType {
  color: string | null;
  icon: string | null;
}

const CourseThemeContext = createContext<CourseThemeContextType>({
  color: null,
  icon: null,
});

export function CourseThemeProvider({
  children,
  color,
  icon,
}: {
  children: ReactNode;
  color: string | null;
  icon: string | null;
}) {
  return (
    <CourseThemeContext.Provider value={{ color, icon }}>
      {children}
    </CourseThemeContext.Provider>
  );
}

export function useCourseTheme() {
  return useContext(CourseThemeContext);
}

