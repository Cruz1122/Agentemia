"use client";

import { useParams, useRouter } from "next/navigation";
import { useCourseData } from "@/hooks/useCourseData";
import { CourseSettingsForm } from "@/components/course/CourseSettingsForm";
import { Loader2 } from "lucide-react";
import { courseLabels } from "@/labels/course";
import { Period } from "@/types/subject";

/**
 * Genera períodos disponibles para el formulario
 */
function generatePeriods(): Period[] {
  const currentYear = new Date().getFullYear();
  const periods: Period[] = [];
  
  // Agregar períodos del año actual y los siguientes 2 años
  for (let year = currentYear; year <= currentYear + 2; year++) {
    periods.push({
      id: `${year}-1`,
      label: `${year}-1`,
      year,
      semester: 1,
    });
    periods.push({
      id: `${year}-2`,
      label: `${year}-2`,
      year,
      semester: 2,
    });
  }
  
  return periods;
}

export default function CourseSettingsPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;
  const { courseData, courseDetails, isLoading, error, reload } = useCourseData(courseId);
  const periods = generatePeriods();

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

  const handleUpdate = () => {
    reload();
  };

  const handleLeave = () => {
    router.push("/");
  };

  const handleDelete = () => {
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-background-dark">
      <CourseSettingsForm
        courseId={courseId}
        courseData={courseData}
        courseDetails={courseDetails}
        periods={periods}
        onUpdate={handleUpdate}
        onLeave={handleLeave}
        onDelete={handleDelete}
      />
    </div>
  );
}

