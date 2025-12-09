"use client";

import { useState, useMemo } from "react";
import { SearchBar } from "@/components/common/SearchBar";
import { PeriodFilter } from "@/components/common/PeriodFilter";
import { IconButton } from "@/components/common/IconButton";
import { SubjectCard } from "@/components/subject/SubjectCard";
import { AddSubjectCard } from "@/components/subject/AddSubjectCard";
import { EmptyState } from "@/components/subject/EmptyState";
import { SubjectModal } from "@/components/subject/SubjectModal";
import { Subject, Period, SubjectFormData } from "@/types/subject";
import { Plus, Filter, ArrowUpDown } from "lucide-react";
import { homeLabels } from "@/labels/home";

// Mock data - será reemplazado por datos de API
const mockPeriods: Period[] = [
  { id: "1", label: "2023 - Semestre 2", year: 2023, semester: 2 },
  { id: "2", label: "2023 - Semestre 1", year: 2023, semester: 1 },
  { id: "3", label: "2022 - Anual", year: 2022, isAnnual: true },
];

const mockSubjects: Subject[] = [
  {
    id: "1",
    name: "Cálculo Diferencial",
    code: "MAT-201",
    role: "student",
    status: "active",
    professor: "Prof. Marco Díaz",
    progress: 75,
    periodId: "1",
    isPublic: false,
    nextEvent: {
      type: "exam",
      title: "Parcial #2",
      date: "Mañana",
      time: "10:00 AM",
    },
  },
  {
    id: "2",
    name: "Historia del Arte",
    code: "ART-105",
    role: "listener",
    status: "pending",
    professor: "Dra. Elena Ruiz",
    progress: 32,
    periodId: "1",
    isPublic: true,
    nextEvent: {
      type: "assignment",
      title: "Ensayo Final",
      date: "15 Nov",
    },
  },
  {
    id: "3",
    name: "Programación Web",
    code: "CIS-302",
    role: "student",
    status: "active",
    professor: "Ing. Carlos Méndez",
    progress: 88,
    periodId: "1",
    isPublic: false,
    nextEvent: {
      type: "lab",
      title: "Proyecto React",
      date: "Jueves",
    },
  },
  {
    id: "4",
    name: "Física Mecánica",
    code: "FIS-101",
    role: "assistant",
    status: "delayed",
    professor: "Dr. Albert Rivera",
    progress: 15,
    periodId: "1",
    isPublic: false,
    nextEvent: {
      type: "warning",
      title: "Revisión notas",
      date: "Hoy",
    },
  },
  {
    id: "5",
    name: "Inglés Técnico",
    code: "ING-400",
    role: "student",
    status: "active",
    professor: "Lic. Sarah Connor",
    progress: 60,
    periodId: "1",
    isPublic: true,
    nextEvent: {
      type: "oral",
      title: "Presentación",
      date: "Martes",
    },
  },
];

export default function Home() {
  const [selectedPeriodId, setSelectedPeriodId] = useState(mockPeriods[0]?.id || "");
  const [searchQuery, setSearchQuery] = useState("");
  const [subjects] = useState<Subject[]>(mockSubjects); // En producción vendrá de API
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingSubject, setEditingSubject] = useState<Subject | undefined>();

  // Filtrar subjects por período y búsqueda
  const filteredSubjects = useMemo(() => {
    let filtered = subjects.filter((subject) => subject.periodId === selectedPeriodId);

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (subject) =>
          subject.name.toLowerCase().includes(query) ||
          subject.code.toLowerCase().includes(query) ||
          subject.professor.toLowerCase().includes(query)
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

  const handleModalSubmit = (data: SubjectFormData) => {
    // TODO: Llamar a API para crear/editar materia
    console.log("Submit materia:", data);
    // Por ahora, solo cerrar el modal
    setIsModalOpen(false);
    setEditingSubject(undefined);
  };

  const handleJoinSubject = () => {
    // TODO: Abrir modal de unirse con código
    console.log("Unirse con código");
  };

  const handleSubjectClick = (subjectId: string) => {
    // TODO: Navegar a página de detalle del subject
    console.log("Click en subject:", subjectId);
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <main className="flex-1 flex justify-center w-full px-4 py-6 lg:px-20 overflow-y-auto">
        <div className="w-full max-w-7xl flex flex-col gap-6 h-full">
          {/* Controls Bar */}
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between flex-shrink-0">
              {/* Filters & Search Group */}
              <div className="flex flex-1 flex-col md:flex-row gap-4">
                {/* Period Selector */}
                <PeriodFilter
                  periods={mockPeriods}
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
                <IconButton icon={Filter} variant="ghost" className="md:hidden" />
                <IconButton icon={ArrowUpDown} variant="ghost" className="md:hidden" />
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
              <EmptyState onCreateClick={handleCreateSubject} onJoinClick={handleJoinSubject} />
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
        periods={mockPeriods}
      />
    </div>
  );
}

