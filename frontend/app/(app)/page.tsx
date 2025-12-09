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
import { getCourses, createCourse, CourseWithMembershipResponse } from "@/lib/api/courses";
import { useToast } from "@/hooks/useToast";
import { getErrorMessage } from "@/utils/errorMessages";

// Períodos académicos desde 2024 hasta 2028
const academicPeriods: Period[] = [
  { id: "2024-1", label: "2024-1", year: 2024, semester: 1 },
  { id: "2024-2", label: "2024-2", year: 2024, semester: 2 },
  { id: "2025-1", label: "2025-1", year: 2025, semester: 1 },
  { id: "2025-2", label: "2025-2", year: 2025, semester: 2 },
  { id: "2026-1", label: "2026-1", year: 2026, semester: 1 },
  { id: "2026-2", label: "2026-2", year: 2026, semester: 2 },
  { id: "2027-1", label: "2027-1", year: 2027, semester: 1 },
  { id: "2027-2", label: "2027-2", year: 2027, semester: 2 },
  { id: "2028-1", label: "2028-1", year: 2028, semester: 1 },
  { id: "2028-2", label: "2028-2", year: 2028, semester: 2 },
];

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
  const [selectedPeriodId, setSelectedPeriodId] = useState(academicPeriods[0]?.id || "");
  const [searchQuery, setSearchQuery] = useState("");
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingSubject, setEditingSubject] = useState<Subject | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  // Función para cargar materias
  const loadCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const courses = await getCourses();
      const mappedSubjects = courses.map(mapCourseToSubject);
      setSubjects(mappedSubjects);
      
      // Si hay materias y no hay período seleccionado, seleccionar el primero
      if (mappedSubjects.length > 0 && !selectedPeriodId) {
        const firstPeriod = mappedSubjects[0].period;
        setSelectedPeriodId(firstPeriod);
      }
    } catch (err) {
      console.error("Error al cargar materias:", err);
      const errorMessage = getErrorMessage(err, "No se pudieron cargar las materias. Por favor, intenta de nuevo.");
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Cargar materias del usuario al montar el componente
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
        // Crear nueva materia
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
        toast.success(`Materia "${data.name}" creada exitosamente`);
        
        // Cerrar modal primero
        setIsModalOpen(false);
        setEditingSubject(undefined);
        
        // Recargar la lista de materias inmediatamente
        setLoading(true);
        try {
          const courses = await getCourses();
          const mappedSubjects = courses.map(mapCourseToSubject);
          setSubjects(mappedSubjects);
          
          // Cambiar al período de la materia recién creada
          setSelectedPeriodId(data.periodId);
        } catch (loadError) {
          console.error("Error al recargar materias:", loadError);
          toast.warning("Materia creada pero no se pudo recargar la lista");
          setError("Materia creada pero no se pudo recargar la lista");
        } finally {
          setLoading(false);
        }
      } else {
        // TODO: Implementar edición de materia
        console.log("Editar materia:", data);
        setIsModalOpen(false);
        setEditingSubject(undefined);
      }
    } catch (err) {
      console.error("Error al guardar materia:", err);
      
      // Extraer mensaje de error usando el helper
      const errorMessage = getErrorMessage(err, "Error al crear la materia. Por favor, intenta de nuevo.");
      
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
    // Recargar la lista de materias después de unirse exitosamente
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
            <p className="text-slate-600 dark:text-slate-400">Cargando materias...</p>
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
              Error al cargar materias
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
                  No se encontraron materias que coincidan con tu búsqueda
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

      {/* Modal de crear/editar asignatura */}
      <SubjectModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSubmit={handleModalSubmit}
        mode={modalMode}
        initialData={editingSubject}
        periods={academicPeriods}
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

