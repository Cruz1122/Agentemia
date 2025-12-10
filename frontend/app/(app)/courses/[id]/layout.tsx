"use client";

import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { courseLabels } from "@/labels/course";
import { useCourseData } from "@/hooks/useCourseData";
import { CourseHeader } from "@/components/course/CourseHeader";
import { CourseTabs } from "@/components/course/CourseTabs";
import { CourseThemeProvider } from "@/contexts/CourseThemeContext";

export default function CourseLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const params = useParams();
  const courseId = params.id as string;
  const { courseData, courseDetails, isLoading, error, reload } = useCourseData(courseId);

  // Estado de carga
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background-dark text-white flex flex-col">
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="text-slate-400">{courseLabels.loading.message}</p>
          </div>
        </div>
      </div>
    );
  }

  // Estado de error
  if (error || !courseData || !courseDetails) {
    return (
      <div className="min-h-screen bg-background-dark text-white flex flex-col">
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="flex flex-col items-center gap-4 max-w-md text-center">
            <div className="w-16 h-16 rounded-full bg-red-900/20 flex items-center justify-center">
              <span className="text-3xl">⚠️</span>
            </div>
            <h2 className="text-xl font-semibold text-white">
              {courseLabels.errors.generic.title}
            </h2>
            <p className="text-slate-400">{error || courseLabels.errors.generic.message}</p>
            <button
              onClick={reload}
              className="mt-4 px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors"
            >
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Estado success - Mostrar layout con header y tabs
  const courseColor = courseDetails.color || null;
  const courseIcon = courseDetails.icon || null;

  return (
    <CourseThemeProvider color={courseColor} icon={courseIcon}>
      <div
        className="min-h-screen text-white flex flex-col"
        style={{
          background: courseColor
            ? `linear-gradient(180deg, ${courseColor}08 0%, #0f0d15 20%, #0f0d15 100%)`
            : "#0f0d15",
        }}
      >
        {/* Header Section - Global */}
        <CourseHeader
          name={courseData.name}
          code={courseDetails.code}
          period={courseData.period}
          userRole={courseData.user_role}
          status="active"
          color={courseColor}
          icon={courseIcon}
          visibility={courseData.visibility}
          memberCounts={courseData.member_counts}
        />

        {/* Tabs Section - Global */}
        <div
          className="px-4 sm:px-6 lg:px-8 pt-4 pb-0 border-b"
          style={{
            borderBottomColor: courseColor ? `${courseColor}20` : "#2e2839",
          }}
        >
          <div className="max-w-[1200px] mx-auto">
            <CourseTabs courseId={courseId} />
          </div>
        </div>

        {/* Content Section - Changes per tab */}
        <div className="flex-1">
          {children}
        </div>
      </div>
    </CourseThemeProvider>
  );
}

