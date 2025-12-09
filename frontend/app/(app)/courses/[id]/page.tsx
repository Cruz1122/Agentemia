"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, ArrowLeft, Users, User, Shield, ShieldCheck } from "lucide-react";
import { getCourseSummary, CourseSummaryResponse } from "@/lib/api/courses";
import { ApiError } from "@/lib/api/auth";
import { courseLabels } from "@/labels/course";
import { homeLabels } from "@/labels/home";
import { getErrorMessage } from "@/utils/errorMessages";
import Link from "next/link";

type PageState = "loading" | "success" | "forbidden" | "notFound" | "error";

export default function CoursePage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;
  
  const [state, setState] = useState<PageState>("loading");
  const [courseData, setCourseData] = useState<CourseSummaryResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    if (courseId) {
      loadCourseSummary();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const loadCourseSummary = async () => {
    try {
      setState("loading");
      const data = await getCourseSummary(courseId);
      setCourseData(data);
      setState("success");
    } catch (err) {
      if (err instanceof ApiError) {
        const status = err.status;
        if (status === 403) {
          setState("forbidden");
        } else if (status === 404) {
          setState("notFound");
        } else {
          setState("error");
          setErrorMessage(getErrorMessage(err, courseLabels.errors.generic.message));
        }
      } else {
        setState("error");
        setErrorMessage(getErrorMessage(err, courseLabels.errors.generic.message));
      }
    }
  };

  const getRoleLabel = (role: "user" | "moderator" | "admin") => {
    return homeLabels.membershipRoles[role] || role;
  };

  const getRoleIcon = (role: "user" | "moderator" | "admin") => {
    switch (role) {
      case "admin":
        return ShieldCheck;
      case "moderator":
        return Shield;
      case "user":
        return User;
      default:
        return User;
    }
  };

  // Estado de carga
  if (state === "loading") {
    return (
      <div className="h-screen flex flex-col overflow-hidden">
        <main className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="text-slate-600 dark:text-slate-400">{courseLabels.loading.message}</p>
          </div>
        </main>
      </div>
    );
  }

  // Estado 403 - No autorizado
  if (state === "forbidden") {
    return (
      <div className="h-screen flex flex-col overflow-hidden">
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="flex flex-col items-center gap-4 max-w-md text-center">
            <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
              <span className="text-3xl">🔒</span>
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              {courseLabels.errors.forbidden.title}
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              {courseLabels.errors.forbidden.message}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-500">
              {courseLabels.errors.forbidden.description}
            </p>
            <Link
              href="/"
              className="mt-4 px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver al inicio
            </Link>
          </div>
        </main>
      </div>
    );
  }

  // Estado 404 - No encontrado
  if (state === "notFound") {
    return (
      <div className="h-screen flex flex-col overflow-hidden">
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="flex flex-col items-center gap-4 max-w-md text-center">
            <div className="w-16 h-16 rounded-full bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center">
              <span className="text-3xl">🔍</span>
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              {courseLabels.errors.notFound.title}
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              {courseLabels.errors.notFound.message}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-500">
              {courseLabels.errors.notFound.description}
            </p>
            <Link
              href="/"
              className="mt-4 px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver al inicio
            </Link>
          </div>
        </main>
      </div>
    );
  }

  // Estado de error genérico
  if (state === "error") {
    return (
      <div className="h-screen flex flex-col overflow-hidden">
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="flex flex-col items-center gap-4 max-w-md text-center">
            <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
              <span className="text-3xl">⚠️</span>
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              {courseLabels.errors.generic.title}
            </h2>
            <p className="text-slate-600 dark:text-slate-400">{errorMessage}</p>
            <p className="text-sm text-slate-500 dark:text-slate-500">
              {courseLabels.errors.generic.description}
            </p>
            <button
              onClick={loadCourseSummary}
              className="mt-4 px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors"
            >
              Reintentar
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Estado success - Mostrar información del curso
  if (state === "success" && courseData) {
    const RoleIcon = getRoleIcon(courseData.user_role);
    const totalStudents = courseData.member_counts?.user || 0;
    const totalModerators = courseData.member_counts?.moderator || 0;
    const totalAdmins = courseData.member_counts?.admin || 0;
    const totalMembers = totalStudents + totalModerators + totalAdmins;

    return (
      <div className="h-screen flex flex-col overflow-hidden">
        <main className="flex-1 flex justify-center w-full px-4 pt-16 lg:pt-6 py-6 lg:px-20 overflow-y-auto">
          <div className="w-full max-w-4xl flex flex-col gap-6">
            {/* Botón de volver */}
            <Link
              href="/"
              className="flex items-center gap-2 text-text-secondary hover:text-white transition-colors self-start"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver</span>
            </Link>

            {/* Encabezado */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold text-white">{courseData.name}</h1>
                <div className="flex flex-wrap items-center gap-4 text-sm text-text-secondary">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{courseLabels.header.period}:</span>
                    <span>{courseData.period}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <RoleIcon className="w-4 h-4" />
                    <span className="font-medium">{courseLabels.header.role}:</span>
                    <span>{getRoleLabel(courseData.user_role)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{courseLabels.info.visibility.label}:</span>
                    <span>
                      {courseData.visibility === "public"
                        ? courseLabels.info.visibility.public
                        : courseLabels.info.visibility.private}
                    </span>
                  </div>
                </div>
              </div>

              {/* Descripción */}
              {courseData.description && (
                <div className="flex flex-col gap-2">
                  <h2 className="text-lg font-semibold text-white">{courseLabels.info.description}</h2>
                  <p className="text-text-secondary leading-relaxed">{courseData.description}</p>
                </div>
              )}

              {/* Bloque de miembros (opcional) */}
              {courseData.member_counts && (
                <div className="flex flex-col gap-3 p-4 rounded-lg bg-surface-dark border border-border-dark">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-semibold text-white">Miembros</h3>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm">
                    {totalAdmins > 0 && (
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-primary" />
                        <span className="text-text-secondary">
                          {courseLabels.members.admins}: {totalAdmins}
                        </span>
                      </div>
                    )}
                    {totalModerators > 0 && (
                      <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4 text-primary" />
                        <span className="text-text-secondary">
                          {courseLabels.members.moderators}: {totalModerators}
                        </span>
                      </div>
                    )}
                    {totalStudents > 0 && (
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-primary" />
                        <span className="text-text-secondary">
                          {courseLabels.members.students}: {totalStudents}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 ml-auto">
                      <span className="text-text-secondary font-medium">
                        Total: {totalMembers} {totalMembers === 1 ? "miembro" : "miembros"}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return null;
}

