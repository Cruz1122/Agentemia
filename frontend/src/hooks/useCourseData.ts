"use client";

import { useEffect, useState } from "react";
import { getCourseSummary, CourseSummaryResponse, getCourse, CourseResponse } from "@/lib/api/courses";
import { ApiError } from "@/lib/api/auth";
import { getErrorMessage } from "@/utils/errorMessages";

export function useCourseData(courseId: string) {
  const [courseData, setCourseData] = useState<CourseSummaryResponse | null>(null);
  const [courseDetails, setCourseDetails] = useState<CourseResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (courseId) {
      loadCourseData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const loadCourseData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [summaryData, detailsData] = await Promise.all([
        getCourseSummary(courseId),
        getCourse(courseId),
      ]);
      setCourseData(summaryData);
      setCourseDetails(detailsData);
    } catch (err) {
      if (err instanceof ApiError) {
        const status = err.status;
        if (status === 403 || status === 404) {
          setError(getErrorMessage(err, "No tienes acceso a este curso"));
        } else {
          setError(getErrorMessage(err, "Error al cargar el curso"));
        }
      } else {
        setError("Error al cargar el curso");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return {
    courseData,
    courseDetails,
    isLoading,
    error,
    reload: loadCourseData,
  };
}

