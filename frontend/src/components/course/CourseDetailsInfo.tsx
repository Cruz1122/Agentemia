"use client";

import { BookOpen, Target, Users } from "lucide-react";
import { courseLabels } from "@/labels/course";
import { useCourseTheme } from "@/contexts/CourseThemeContext";
import { CourseSummaryResponse } from "@/lib/api/courses";

interface CourseDetailsInfoProps {
  courseData: CourseSummaryResponse;
}

export function CourseDetailsInfo({ courseData }: Readonly<CourseDetailsInfoProps>) {
  const { color } = useCourseTheme();
  const courseColor = color || "#6366f1"; // Fallback a primary

  return (
    <div className="mb-6 sm:mb-8">
      <div
        className="rounded-xl border p-6 sm:p-8"
        style={{
          background: color
            ? `linear-gradient(135deg, ${color}10 0%, #2e2839 100%)`
            : "#2e2839",
          borderColor: color ? `${color}40` : "#443b54",
        }}
      >
        <div className="flex flex-col gap-6">
          {/* Descripción del curso */}
          <div className="flex flex-col gap-3 min-h-[80px]">
            <div className="flex items-center gap-2 h-6">
              <BookOpen
                size={20}
                style={{ color: courseColor }}
              />
              <h3 className="text-white text-base sm:text-lg font-bold">
                {courseLabels.details.description}
              </h3>
            </div>
            <p className="text-[#a79db9] text-sm leading-relaxed">
              {courseData.description || courseLabels.details.noObjectives}
            </p>
          </div>

          {/* Objetivos */}
          {courseData.objectives ? (
            <div className="flex flex-col gap-3 min-h-[80px]">
              <div className="flex items-center gap-2 h-6">
                <Target
                  size={20}
                  style={{ color: courseColor }}
                />
                <h3 className="text-white text-base sm:text-lg font-bold">
                  {courseLabels.details.objectives}
                </h3>
              </div>
              <p className="text-[#a79db9] text-sm leading-relaxed whitespace-pre-line">
                {courseData.objectives}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3 min-h-[80px]">
              <div className="flex items-center gap-2 h-6">
                <Target
                  size={20}
                  style={{ color: courseColor }}
                />
                <h3 className="text-white text-base sm:text-lg font-bold">
                  {courseLabels.details.objectives}
                </h3>
              </div>
              <p className="text-[#a79db9] text-sm">
                {courseLabels.details.noObjectives}
              </p>
            </div>
          )}

          {/* Profesor(es) */}
          <div className="flex flex-col gap-3 min-h-[80px]">
            <div className="flex items-center gap-2 h-6">
              <Users
                size={20}
                style={{ color: courseColor }}
              />
              <h3 className="text-white text-base sm:text-lg font-bold">
                {courseLabels.details.professors}
              </h3>
            </div>
            {courseData.professors && courseData.professors.length > 0 ? (
              <div className="flex flex-col gap-2">
                {courseData.professors.map((professor, index) => (
                  <div
                    key={index}
                    className="p-3 rounded-lg border min-h-[60px] flex flex-col justify-center"
                    style={{
                      backgroundColor: color ? `${color}05` : "#0f0d15",
                      borderColor: color ? `${color}30` : "#443b54",
                    }}
                  >
                    <p className="text-white text-sm font-medium">
                      {professor.name}
                    </p>
                    <p className="text-[#a79db9] text-xs mt-1">
                      {professor.email}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[#a79db9] text-sm">
                {courseLabels.details.noProfessors}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

