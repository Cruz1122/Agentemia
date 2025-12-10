"use client";

import { useParams } from "next/navigation";
import { Plus, Calendar, TrendingUp, CalendarCog, CalendarX, ArrowRight } from "lucide-react";
import { courseLabels } from "@/labels/course";
import { useCourseTheme } from "@/contexts/CourseThemeContext";
import { useCourseData } from "@/hooks/useCourseData";
import { CourseDetailsInfo } from "@/components/course/CourseDetailsInfo";

export default function CoursePage() {
  const params = useParams();
  const courseId = params.id as string;
  const { courseData } = useCourseData(courseId);
  const { color } = useCourseTheme();
  const courseColor = color || "#6366f1"; // Fallback a primary

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="max-w-[1200px] mx-auto">
        {/* Course Details Info - Before PIAA */}
        {courseData && <CourseDetailsInfo courseData={courseData} />}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column (65%) */}
              <div className="lg:col-span-8 flex flex-col gap-6">
                {/* Empty State Hero Card */}
                <div
                  className="rounded-xl p-6 sm:p-8 border flex flex-col sm:flex-row gap-6 sm:gap-8 items-center relative overflow-hidden group transition-colors"
                  style={{
                    background: color
                      ? `linear-gradient(135deg, ${color}15 0%, ${color}08 50%, #2e2839 100%)`
                      : "#2e2839",
                    borderColor: color ? `${color}40` : "#443b54",
                  }}
                >
                  {/* Abstract Background Decoration */}
                  <div
                    className="absolute -right-20 -top-20 w-64 h-64 rounded-full blur-3xl pointer-events-none transition-all duration-500"
                    style={{
                      backgroundColor: color ? `${color}20` : "rgba(99, 102, 241, 0.1)",
                    }}
                  ></div>
                  
                  {/* Illustration Placeholder */}
                  <div
                    className="shrink-0 w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-background-dark border-4 flex items-center justify-center shadow-xl z-10"
                    style={{
                      borderColor: color ? `${color}60` : "#443b54",
                    }}
                  >
                    <CalendarCog
                      style={{
                        color: color || "#6366f1",
                        opacity: 0.8,
                      }}
                      size={48}
                    />
                  </div>
                  
                  <div className="flex flex-col items-center sm:items-start text-center sm:text-left z-10 flex-1">
                    <h3 className="text-white text-lg sm:text-xl font-bold mb-2">
                      {courseLabels.home.emptyStudyPlan.title}
                    </h3>
                    <p className="text-[#a79db9] text-sm leading-relaxed mb-4 sm:mb-6 max-w-md">
                      {courseLabels.home.emptyStudyPlan.description}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                      <button
                        className="text-white font-semibold py-2.5 px-5 rounded-lg shadow-lg transition-all flex items-center justify-center gap-2 text-sm"
                        style={{
                          backgroundColor: courseColor,
                          boxShadow: `0 10px 15px -3px ${courseColor}25`,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.opacity = "0.9";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.opacity = "1";
                        }}
                      >
                        <Plus className="w-4 h-4" />
                        {courseLabels.home.emptyStudyPlan.createButton}
                      </button>
                      <button className="text-[#a79db9] hover:text-white font-medium py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm underline decoration-transparent hover:decoration-current">
                        {courseLabels.home.emptyStudyPlan.seeDeliverables}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Next Sessions Section */}
                <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-center border-b border-[#2e2839] pb-3">
                    <h3 className="text-white text-base sm:text-lg font-bold">{courseLabels.home.nextSessions.title}</h3>
                  </div>

                  {/* Empty Sessions State */}
                  <div className="bg-[#1e1b29] border border-dashed border-[#443b54] rounded-xl p-6 sm:p-8 flex flex-col items-center justify-center gap-3 text-center min-h-[140px]">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#2e2839] flex items-center justify-center">
                      <CalendarX className="text-[#a79db9]" size={20} />
                    </div>
                    <p className="text-white font-medium text-sm sm:text-base">{courseLabels.home.nextSessions.empty.title}</p>
                    <p className="text-[#a79db9] text-xs sm:text-sm">{courseLabels.home.nextSessions.empty.description}</p>
                  </div>
                </div>
              </div>

              {/* Right Column (35%) */}
              <div className="lg:col-span-4 flex flex-col gap-6">
                {/* Quick Status Widget */}
                <div
                  className="rounded-xl p-5 border flex flex-col gap-4 transition-colors"
                  style={{
                    background: color
                      ? `linear-gradient(135deg, ${color}10 0%, #2e2839 100%)`
                      : "#2e2839",
                    borderColor: color ? `${color}40` : "#443b54",
                  }}
                >
                  <h4 className="text-white text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                    <TrendingUp style={{ color: courseColor }} size={16} />
                    {courseLabels.home.quickStatus.title}
                  </h4>

                  {/* Progress */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs text-[#a79db9] font-medium">
                      <span>{courseLabels.home.quickStatus.progress}</span>
                      <span className="text-white">0%</span>
                    </div>
                    <div className="w-full bg-background-dark rounded-full h-2 overflow-hidden">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          backgroundColor: courseColor,
                          width: "2%",
                        }}
                      ></div>
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div
                      className="p-3 rounded-lg border transition-colors"
                      style={{
                        backgroundColor: color ? `${color}05` : "#0f0d15",
                        borderColor: color ? `${color}30` : "#443b54",
                      }}
                    >
                      <span className="block text-xl sm:text-2xl font-bold text-white">0</span>
                      <span className="text-xs text-[#a79db9] mt-1 block">{courseLabels.home.quickStatus.pendingSessions}</span>
                    </div>
                    <div
                      className="p-3 rounded-lg border transition-colors"
                      style={{
                        backgroundColor: color ? `${color}05` : "#0f0d15",
                        borderColor: color ? `${color}30` : "#443b54",
                      }}
                    >
                      <span className="block text-xl sm:text-2xl font-bold text-white">--</span>
                      <span className="text-xs text-[#a79db9] mt-1 block">{courseLabels.home.quickStatus.nextMilestone}</span>
                    </div>
                  </div>

                  {/* Priority Tags */}
                  <div className="flex flex-col gap-2">
                    <span className="text-xs text-[#a79db9] font-medium">{courseLabels.home.quickStatus.priorityAreas}</span>
                    <div className="flex flex-wrap gap-2">
                      <span
                        className="px-2.5 py-1 text-xs rounded-md border"
                        style={{
                          backgroundColor: color ? `${color}20` : "rgba(99, 102, 241, 0.2)",
                          color: courseColor,
                          borderColor: color ? `${color}30` : "rgba(99, 102, 241, 0.3)",
                        }}
                      >
                        Memoria Caché
                      </span>
                      <span className="px-2.5 py-1 bg-[#443b54] text-[#a79db9] text-xs rounded-md border border-[#564d6a]">Pipeline</span>
                    </div>
                  </div>
                </div>

                {/* Upcoming Events Widget */}
                <div
                  className="rounded-xl border overflow-hidden flex flex-col transition-colors"
                  style={{
                    background: color
                      ? `linear-gradient(135deg, ${color}10 0%, #2e2839 100%)`
                      : "#2e2839",
                    borderColor: color ? `${color}40` : "#443b54",
                  }}
                >
                  <div
                    className="p-4 sm:p-5 border-b"
                    style={{
                      backgroundColor: color ? `${color}15` : "#282333",
                      borderColor: color ? `${color}40` : "#443b54",
                    }}
                  >
                    <h4 className="text-white text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                      <Calendar className="text-[#a79db9]" size={16} />
                      {courseLabels.home.upcomingEvents.title}
                    </h4>
                  </div>

                  <div className="flex flex-col">
                    {/* Event Items - Placeholder */}
                    <div className="p-6 sm:p-8 flex flex-col items-center justify-center gap-3 text-center min-h-[180px] text-[#a79db9] text-sm">
                      <CalendarX className="text-[#443b54]" size={32} />
                      <p className="text-xs">No hay eventos próximos</p>
                    </div>
                  </div>

                  <div
                    className="p-3 border-t"
                    style={{
                      backgroundColor: color ? `${color}08` : "#231f2d",
                      borderColor: color ? `${color}40` : "#443b54",
                    }}
                  >
                    <button
                      className="w-full flex items-center justify-center gap-2 hover:text-white text-xs font-bold uppercase tracking-wider py-2 transition-colors"
                      style={{
                        color: courseColor,
                      }}
                    >
                      {courseLabels.home.upcomingEvents.seeAll}
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
  );
}

