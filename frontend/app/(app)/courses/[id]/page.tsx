"use client";

import { Plus, Calendar, TrendingUp, CalendarCog, CalendarX, ArrowRight } from "lucide-react";
import { courseLabels } from "@/labels/course";

export default function CoursePage() {
  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column (65%) */}
              <div className="lg:col-span-8 flex flex-col gap-6">
                {/* Empty State Hero Card */}
                <div className="bg-[#2e2839] rounded-xl p-6 sm:p-8 border border-[#443b54] flex flex-col sm:flex-row gap-6 sm:gap-8 items-center relative overflow-hidden group hover:border-primary/30 transition-colors">
                  {/* Abstract Background Decoration */}
                  <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none group-hover:bg-primary/20 transition-all duration-500"></div>
                  
                  {/* Illustration Placeholder */}
                  <div className="shrink-0 w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-background-dark border-4 border-[#443b54] flex items-center justify-center shadow-xl z-10">
                    <CalendarCog className="text-primary opacity-80" size={48} />
                  </div>
                  
                  <div className="flex flex-col items-center sm:items-start text-center sm:text-left z-10 flex-1">
                    <h3 className="text-white text-lg sm:text-xl font-bold mb-2">
                      {courseLabels.home.emptyStudyPlan.title}
                    </h3>
                    <p className="text-[#a79db9] text-sm leading-relaxed mb-4 sm:mb-6 max-w-md">
                      {courseLabels.home.emptyStudyPlan.description}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                      <button className="bg-primary hover:bg-primary-hover text-white font-semibold py-2.5 px-5 rounded-lg shadow-lg shadow-primary/25 transition-all flex items-center justify-center gap-2 text-sm">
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
                <div className="bg-[#2e2839] rounded-xl p-5 border border-[#443b54] flex flex-col gap-4 hover:border-primary/30 transition-colors">
                  <h4 className="text-white text-xs sm:text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                    <TrendingUp className="text-primary" size={16} />
                    {courseLabels.home.quickStatus.title}
                  </h4>

                  {/* Progress */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs text-[#a79db9] font-medium">
                      <span>{courseLabels.home.quickStatus.progress}</span>
                      <span className="text-white">0%</span>
                    </div>
                    <div className="w-full bg-background-dark rounded-full h-2 overflow-hidden">
                      <div className="bg-primary h-2 rounded-full transition-all" style={{ width: "2%" }}></div>
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-background-dark p-3 rounded-lg border border-[#443b54]/50 hover:border-[#443b54] transition-colors">
                      <span className="block text-xl sm:text-2xl font-bold text-white">0</span>
                      <span className="text-xs text-[#a79db9] mt-1 block">{courseLabels.home.quickStatus.pendingSessions}</span>
                    </div>
                    <div className="bg-background-dark p-3 rounded-lg border border-[#443b54]/50 hover:border-[#443b54] transition-colors">
                      <span className="block text-xl sm:text-2xl font-bold text-white">--</span>
                      <span className="text-xs text-[#a79db9] mt-1 block">{courseLabels.home.quickStatus.nextMilestone}</span>
                    </div>
                  </div>

                  {/* Priority Tags */}
                  <div className="flex flex-col gap-2">
                    <span className="text-xs text-[#a79db9] font-medium">{courseLabels.home.quickStatus.priorityAreas}</span>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-2.5 py-1 bg-primary/20 text-primary text-xs rounded-md border border-primary/30">Memoria Caché</span>
                      <span className="px-2.5 py-1 bg-[#443b54] text-[#a79db9] text-xs rounded-md border border-[#564d6a]">Pipeline</span>
                    </div>
                  </div>
                </div>

                {/* Upcoming Events Widget */}
                <div className="bg-[#2e2839] rounded-xl border border-[#443b54] overflow-hidden flex flex-col hover:border-primary/30 transition-colors">
                  <div className="p-4 sm:p-5 border-b border-[#443b54] bg-[#282333]">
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

                  <div className="p-3 bg-[#231f2d] border-t border-[#443b54]">
                    <button className="w-full flex items-center justify-center gap-2 text-primary hover:text-white text-xs font-bold uppercase tracking-wider py-2 transition-colors">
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

