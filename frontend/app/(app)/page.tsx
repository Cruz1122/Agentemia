"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SearchBar } from "@/components/common/SearchBar";
import { PeriodFilter } from "@/components/common/PeriodFilter";
import { SubjectCard } from "@/components/subject/SubjectCard";
import { AddSubjectCard } from "@/components/subject/AddSubjectCard";
import { EmptyState } from "@/components/subject/EmptyState";
import { SubjectModal } from "@/components/subject/SubjectModal";
import { JoinCourseModal } from "@/components/subject/JoinCourseModal";
import { Subject, Period, SubjectFormData } from "@/types/subject";
import { Plus, Loader2 } from "lucide-react";
import { homeLabels } from "@/labels/home";
import { getCourses, createCourse, updateCourse, CourseWithMembershipResponse } from "@/lib/api/courses";
import { useToast } from "@/hooks/useToast";
import { getErrorMessage } from "@/utils/errorMessages";

/**
 * Parsea un string de período (formato "YYYY-S" o "YYYY-S") y lo convierte a Period
 */
function parsePeriod(periodString: string): Period | null {
  // Formato esperado: "YYYY-S" (ej: "2024-1", "2025-2")
  const match = /^(\d{4})-(\d+)$/.exec(periodString);
  if (!match) {
    return null;
  }
  
  const year = Number.parseInt(match[1], 10);
  const semester = Number.parseInt(match[2], 10);
  
  if (Number.isNaN(year) || Number.isNaN(semester) || semester < 1 || semester > 2) {
    return null;
  }
  
  return {
    id: periodString,
    label: periodString,
    year,
    semester,
  };
}

/**
 * Genera períodos del año actual (dos semestres)
 */
function getCurrentYearPeriods(): Period[] {
  const currentYear = new Date().getFullYear();
  return [
    { id: `${currentYear}-1`, label: `${currentYear}-1`, year: currentYear, semester: 1 },
    { id: `${currentYear}-2`, label: `${currentYear}-2`, year: currentYear, semester: 2 },
  ];
}

/**
 * Genera períodos para el modal (incluye períodos de cursos existentes + períodos futuros)
 */
function generatePeriodsForModal(courses: Subject[]): Period[] {
  const currentYear = new Date().getFullYear();
  const periodsSet = new Set<string>();
  
  // Agregar períodos de los cursos existentes
  courses.forEach((course) => {
    if (course.period) {
      periodsSet.add(course.period);
    }
  });
  
  // Agregar períodos del año actual y los siguientes 2 años
  for (let year = currentYear; year <= currentYear + 2; year++) {
    periodsSet.add(`${year}-1`);
    periodsSet.add(`${year}-2`);
  }
  
  // Convertir a Period[] y ordenar por año y semestre (más reciente primero)
  const periods: Period[] = [];
  periodsSet.forEach((periodString) => {
    const period = parsePeriod(periodString);
    if (period) {
      periods.push(period);
    }
  });
  
  // Ordenar ascendente por año y semestre
  periods.sort((a, b) => {
    const yearDiff = a.year - b.year;
    if (yearDiff !== 0) return yearDiff;
    return (a.semester ?? 0) - (b.semester ?? 0);
  });
  
  return periods;
}

/**
 * Extrae períodos únicos de los cursos y los convierte a Period[]
 * Si no hay cursos, retorna los períodos del año actual
 */
function extractPeriodsFromCourses(courses: Subject[]): Period[] {
  if (courses.length === 0) {
    return getCurrentYearPeriods();
  }
  
  // Extraer períodos únicos de los cursos
  const uniquePeriods = new Set<string>();
  courses.forEach((course) => {
    if (course.period) {
      uniquePeriods.add(course.period);
    }
  });
  
  // Convertir a Period[] y ordenar por año y semestre (más reciente primero)
  const periods: Period[] = [];
  uniquePeriods.forEach((periodString) => {
    const period = parsePeriod(periodString);
    if (period) {
      periods.push(period);
    }
  });
  
  // Ordenar ascendente por año y semestre
  periods.sort((a, b) => {
    const yearDiff = a.year - b.year;
    if (yearDiff !== 0) return yearDiff;
    return (a.semester ?? 0) - (b.semester ?? 0);
  });
  
  return periods;
}

/**
 * Convierte la respuesta del backend a Subject para el frontend
 */
function mapCourseToSubject(course: CourseWithMembershipResponse): Subject {
  return {
    // Campos del backend
    id: course.id,
    code: course.code,
    name: course.name,
    description: course.description,
    period: course.period,
    visibility: course.visibility,
    created_by: course.created_by,
    invitation_code: course.invitation_code,
    color: course.color,
    icon: course.icon,
    created_at: course.created_at,
    updated_at: course.updated_at,
    role: course.role,
    status: course.status,
    // Campos legacy para compatibilidad
    periodId: course.period,
    isPublic: course.visibility === "public",
    invitationCode: course.invitation_code || undefined,
    invitationToken: course.invitation_token || null,
    // Campos calculados para la UI
    professor: course.created_by_name, // Nombre del administrador/creador
    progress: 0, // TODO: Calcular progreso real
    nextEvent: undefined, // TODO: Obtener próximo evento del backend
  };
}

export default function Home() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingSubject, setEditingSubject] = useState<Subject | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  // Generar períodos disponibles para el filtro (solo períodos de cursos existentes o año actual)
  const academicPeriods = useMemo(() => {
    return extractPeriodsFromCourses(subjects);
  }, [subjects]);

  // Generar períodos para el modal (incluye períodos futuros para crear nuevos cursos)
  const modalPeriods = useMemo(() => {
    return generatePeriodsForModal(subjects);
  }, [subjects]);

  // Estado para el período seleccionado, inicializado con el primer período disponible
  const [selectedPeriodId, setSelectedPeriodId] = useState<string>("");

  // Función para cargar cursos
  const loadCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const courses = await getCourses();
      const mappedSubjects = courses.map(mapCourseToSubject);
      setSubjects(mappedSubjects);
    } catch (err) {
      console.error("Error al cargar cursos:", err);
      const errorMessage = getErrorMessage(err, "No se pudieron cargar los cursos. Por favor, intenta de nuevo.");
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Actualizar período seleccionado cuando cambian los períodos disponibles
  useEffect(() => {
    if (academicPeriods.length > 0 && !selectedPeriodId) {
      // Seleccionar el primer período disponible (más reciente)
      setSelectedPeriodId(academicPeriods[0].id);
    } else if (academicPeriods.length > 0 && selectedPeriodId) {
      // Verificar que el período seleccionado aún existe en la lista
      const periodExists = academicPeriods.some((p) => p.id === selectedPeriodId);
      if (!periodExists) {
        // Si el período ya no existe, seleccionar el primero disponible
        setSelectedPeriodId(academicPeriods[0].id);
      }
    }
  }, [academicPeriods, selectedPeriodId]);

  // Cargar cursos del usuario al montar el componente
  useEffect(() => {
    loadCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Solo ejecutar al montar

  // Filtrar subjects por período y búsqueda
  const filteredSubjects = useMemo(() => {
    let filtered = subjects.filter((subject) => subject.periodId === selectedPeriodId);

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (subject) =>
          subject.name.toLowerCase().includes(query) ||
          subject.code.toLowerCase().includes(query) ||
          (subject.professor && subject.professor.toLowerCase().includes(query))
      );
    }

    return filtered;
  }, [subjects, selectedPeriodId, searchQuery]);

  const handleCreateSubject = () => {
    setModalMode("create");
    setEditingSubject(undefined);
    setIsModalOpen(true);
  };

  const handleEditSubject = (subject: Subject) => {
    setModalMode("edit");
    setEditingSubject(subject);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingSubject(undefined);
  };

  const handleModalSubmit = async (data: SubjectFormData) => {
    try {
      if (modalMode === "create") {
        // Crear nuevo curso
        const courseData = {
          code: data.code,
          name: data.name,
          description: data.description || "",
          period: data.periodId,
          visibility: data.isPublic ? "public" as const : "private" as const,
          invitation_code: data.invitationCode || null,
          color: data.color || null,
          icon: data.icon || null,
        };
        
        await createCourse(courseData);
        
        // Mostrar toast de éxito
        toast.success(`Curso "${data.name}" creado exitosamente`);
        
        // Cerrar modal primero
        setIsModalOpen(false);
        setEditingSubject(undefined);
        
        // Recargar la lista de cursos inmediatamente
        setLoading(true);
        try {
          const courses = await getCourses();
          const mappedSubjects = courses.map(mapCourseToSubject);
          setSubjects(mappedSubjects);
          
          // Cambiar al período del curso recién creado
          setSelectedPeriodId(data.periodId);
        } catch (loadError) {
          console.error("Error al recargar cursos:", loadError);
          toast.warning("Curso creado pero no se pudo recargar la lista");
          setError("Curso creado pero no se pudo recargar la lista");
        } finally {
          setLoading(false);
        }
      } else {
        if (!editingSubject) {
          throw new Error("No hay curso seleccionado para editar.");
        }

        const courseData = {
          code: data.code,
          name: data.name,
          description: data.description || "",
          period: data.periodId,
          visibility: data.isPublic ? ("public" as const) : ("private" as const),
          invitation_code: data.invitationCode || null,
          color: data.color || null,
          icon: data.icon || null,
        };

        await updateCourse(editingSubject.id, courseData);

        toast.success(`Curso "${data.name}" actualizado exitosamente`);

        setIsModalOpen(false);
        setEditingSubject(undefined);

        // Recargar la lista para reflejar los cambios
        setLoading(true);
        try {
          const courses = await getCourses();
          const mappedSubjects = courses.map(mapCourseToSubject);
          setSubjects(mappedSubjects);
          setSelectedPeriodId(data.periodId);
        } catch (loadError) {
          console.error("Error al recargar cursos:", loadError);
          toast.warning("Curso actualizado pero no se pudo recargar la lista");
          setError("Curso actualizado pero no se pudo recargar la lista");
        } finally {
          setLoading(false);
        }
      }
    } catch (err) {
      console.error("Error al guardar curso:", err);
      
      // Extraer mensaje de error usando el helper
      const errorMessage = getErrorMessage(err, "Error al crear el curso. Por favor, intenta de nuevo.");
      
      // Mostrar toast de error
      toast.error(errorMessage);
      setError(errorMessage);
      // No cerrar el modal si hay error para que el usuario pueda corregir
    }
  };

  const handleJoinSubject = () => {
    setIsJoinModalOpen(true);
  };

  const handleJoinSuccess = async (coursePeriod?: string) => {
    // Recargar la lista de cursos después de unirse exitosamente
    await loadCourses();
    
    // Cambiar al período académico correspondiente si se proporciona
    if (coursePeriod) {
      setSelectedPeriodId(coursePeriod);
    }
  };

  const handleSubjectClick = (subjectId: string) => {
    router.push(`/courses/${subjectId}`);
  };

  // Mostrar loading spinner
  if (loading) {
    return (
      <div className="h-screen flex flex-col overflow-hidden">
        <main className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="text-slate-600 dark:text-slate-400">Cargando cursos...</p>
          </div>
        </main>
      </div>
    );
  }

  // Mostrar error
  if (error) {
    return (
      <div className="h-screen flex flex-col overflow-hidden">
        <main className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4 max-w-md text-center">
            <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
              <span className="text-3xl">⚠️</span>
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Error al cargar cursos
            </h2>
            <p className="text-slate-600 dark:text-slate-400">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors"
            >
              Reintentar
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <main className="flex-1 flex justify-center w-full px-4 pt-16 lg:pt-6 py-6 lg:px-20 overflow-y-auto">
        <div className="w-full max-w-7xl flex flex-col gap-6 h-full">
          {/* Controls Bar */}
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between flex-shrink-0">
              {/* Filters & Search Group */}
              <div className="flex flex-1 flex-col md:flex-row gap-4">
                {/* Period Selector */}
                <PeriodFilter
                  periods={academicPeriods}
                  selectedPeriodId={selectedPeriodId}
                  onPeriodChange={setSelectedPeriodId}
                />

                {/* Search Bar */}
                <div className="relative flex-1 max-w-xl">
                  <SearchBar
                    placeholder={homeLabels.search.placeholder}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleJoinSubject}
                  className="flex items-center justify-center gap-2 bg-surface-dark hover:bg-[#3d354b] text-white font-medium rounded-lg text-sm px-5 py-3 transition-colors border border-border-dark hover:border-[#4a415a]"
                >
                  <span className="hidden sm:inline">{homeLabels.actions.joinWithCode}</span>
                </button>
                <button
                  onClick={handleCreateSubject}
                  className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg text-sm px-5 py-3 transition-colors shadow-lg shadow-primary/20"
                >
                  <Plus className="w-5 h-5" />
                  <span className="hidden sm:inline">{homeLabels.actions.createSubject}</span>
                </button>
              </div>
            </div>

          {/* Content Grid */}
          <div className="flex-1 overflow-y-auto">
            {filteredSubjects.length === 0 && searchQuery === "" ? (
              <EmptyState onCreateClick={handleCreateSubject} />
            ) : filteredSubjects.length === 0 && searchQuery !== "" ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <p className="text-slate-600 dark:text-slate-400 text-lg">
                  No se encontraron cursos que coincidan con tu búsqueda
                </p>
                <p className="text-slate-500 dark:text-slate-500 text-sm mt-2">
                  Intenta con otros términos de búsqueda
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredSubjects.map((subject, index) => (
                  <div
                    key={subject.id}
                    className="search-result-item"
                    style={{
                      animationDelay: `${index * 50}ms`,
                    }}
                  >
                    <SubjectCard
                      subject={subject}
                      onClick={() => handleSubjectClick(subject.id)}
                      onEdit={handleEditSubject}
                    />
                  </div>
                ))}
                <div
                  className="search-result-item"
                  style={{
                    animationDelay: `${filteredSubjects.length * 50}ms`,
                  }}
                >
                  <AddSubjectCard onClick={handleCreateSubject} />
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modal de crear/editar curso */}
      <SubjectModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSubmit={handleModalSubmit}
        mode={modalMode}
        initialData={editingSubject}
        periods={modalPeriods}
      />

      {/* Modal de unirse con código */}
      <JoinCourseModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
        onSuccess={handleJoinSuccess}
      />
    </div>
  );
}

