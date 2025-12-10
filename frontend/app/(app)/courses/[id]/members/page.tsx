"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { Loader2, MoreVertical } from "lucide-react";
import { getCourseMembers, CourseMemberResponse, updateMemberRole, updateMemberStatus, deleteMember } from "@/lib/api/courses";
import { getMe } from "@/lib/api/auth";
import { useCourseData } from "@/hooks/useCourseData";
import { courseLabels } from "@/labels/course";
import { getErrorMessage } from "@/utils/errorMessages";
import { MembersSearchBar } from "@/components/course/MembersSearchBar";
import { MemberRow } from "@/components/course/MemberRow";
import { MemberStatusBadge } from "@/components/course/MemberStatusBadge";
import { MemberActionsMenu } from "@/components/course/MemberActionsMenu";
import { InvitationModal } from "@/components/course/InvitationModal";
import { exportMembersToExcel } from "@/utils/exportMembers";
import { getInitials, getAvatarColor, formatRelativeTime } from "@/utils/memberUtils";
import { useToast } from "@/hooks/useToast";
import { useCourseTheme } from "@/contexts/CourseThemeContext";

export default function CourseMembersPage() {
  const params = useParams();
  const courseId = params.id as string;
  const { courseData, courseDetails, isLoading: isLoadingCourse } = useCourseData(courseId);
  const toast = useToast();
  const { color } = useCourseTheme();
  const courseColor = color || "#6366f1"; // Fallback a primary
  
  const [members, setMembers] = useState<CourseMemberResponse[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingMembers, setIsLoadingMembers] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isInvitationModalOpen, setIsInvitationModalOpen] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | undefined>(undefined);
  const membersPerPage = 10;

  useEffect(() => {
    if (courseId) {
      loadMembers();
      loadCurrentUser();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const loadCurrentUser = async () => {
    try {
      const user = await getMe();
      setCurrentUserId(user.id);
    } catch (err) {
      // Si falla, no es crítico, simplemente no pasamos el currentUserId
      console.error("Error al obtener usuario actual:", err);
    }
  };

  const loadMembers = async () => {
    try {
      setIsLoadingMembers(true);
      const membersData = await getCourseMembers(courseId);
      setMembers(membersData);
    } catch (err) {
      setErrorMessage(getErrorMessage(err, courseLabels.members.error));
    } finally {
      setIsLoadingMembers(false);
    }
  };

  // Filtrar miembros por búsqueda
  const filteredMembers = useMemo(() => {
    if (!searchQuery.trim()) return members;
    
    const query = searchQuery.toLowerCase();
    return members.filter(
      (member) =>
        member.name.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query) ||
        member.role.toLowerCase().includes(query)
    );
  }, [members, searchQuery]);

  // Separar profesores (admin/moderator) y estudiantes (user)
  const professors = useMemo(
    () => filteredMembers.filter((m) => m.role === "admin" || m.role === "moderator"),
    [filteredMembers]
  );

  const students = useMemo(
    () => filteredMembers.filter((m) => m.role === "user"),
    [filteredMembers]
  );

  // Paginación para estudiantes
  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * membersPerPage;
    return students.slice(start, start + membersPerPage);
  }, [students, currentPage]);

  const totalPages = Math.ceil(students.length / membersPerPage);

  // Handlers para acciones de miembros
  const handleRoleUpdate = async (userId: string, role: "user" | "moderator" | "admin") => {
    try {
      await updateMemberRole(courseId, userId, role);
      toast.success(courseLabels.members.actions.success.roleUpdated);
      await loadMembers(); // Recargar lista
    } catch (err) {
      const errorMessage = getErrorMessage(err, courseLabels.members.actions.error.roleUpdateFailed);
      toast.error(errorMessage);
    }
  };

  const handleStatusUpdate = async (userId: string, status: "active" | "inactive") => {
    try {
      await updateMemberStatus(courseId, userId, status);
      toast.success(courseLabels.members.actions.success.statusUpdated);
      await loadMembers(); // Recargar lista
    } catch (err) {
      const errorMessage = getErrorMessage(err, courseLabels.members.actions.error.statusUpdateFailed);
      toast.error(errorMessage);
    }
  };

  const handleExpel = async (userId: string) => {
    try {
      await deleteMember(courseId, userId);
      toast.success(courseLabels.members.actions.success.memberExpelled);
      await loadMembers(); // Recargar lista
    } catch (err) {
      const errorMessage = getErrorMessage(err, courseLabels.members.actions.error.expelFailed);
      toast.error(errorMessage);
    }
  };

  const handleExport = () => {
    if (members.length === 0) {
      toast.warning("No hay miembros para exportar");
      return;
    }
    const courseName = courseDetails?.name || courseData?.name || "Curso";
    exportMembersToExcel(members, courseName);
    toast.success("Lista exportada exitosamente");
  };

  // Estado de carga
  if (isLoadingCourse || isLoadingMembers) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-[1200px] mx-auto flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-12 h-12 animate-spin text-primary" />
            <p className="text-slate-400">{courseLabels.members.loading}</p>
          </div>
        </div>
      </div>
    );
  }

  // Estado de error
  if (errorMessage) {
    return (
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-[1200px] mx-auto flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4 max-w-md text-center">
            <div className="w-16 h-16 rounded-full bg-red-900/20 flex items-center justify-center">
              <span className="text-3xl">⚠️</span>
            </div>
            <h2 className="text-xl font-semibold text-white">
              {courseLabels.errors.generic.title}
            </h2>
            <p className="text-slate-400">{errorMessage}</p>
            <button
              onClick={loadMembers}
              className="mt-4 px-6 py-2 text-white rounded-lg transition-colors"
              style={{
                backgroundColor: courseColor,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = "0.9";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = "1";
              }}
            >
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Estado success
  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="max-w-[1200px] mx-auto flex flex-col gap-6">

            {/* Search and Actions */}
            <MembersSearchBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onInviteClick={() => {
                if (courseData?.user_role === "admin" || courseData?.user_role === "moderator") {
                  setIsInvitationModalOpen(true);
                } else {
                  toast.warning("Solo los administradores y moderadores pueden invitar integrantes");
                }
              }}
            />

            {/* Members List */}
            <div className="flex flex-col gap-6 w-full mt-2">
              {/* Professors Section */}
              {professors.length > 0 && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-[#a79db9] text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                      {courseLabels.members.professors}
                      <span className="bg-[#2e2839] text-white px-2 py-0.5 rounded-full text-[10px] border border-[#443b54]">
                        {professors.length}
                      </span>
                    </h3>
                  </div>
                  <div
                    className="rounded-xl border overflow-hidden"
                    style={{
                      background: color
                        ? `linear-gradient(135deg, ${color}10 0%, #2e2839 100%)`
                        : "#2e2839",
                      borderColor: color ? `${color}40` : "#443b54",
                    }}
                  >
                    {professors.map((member) => (
                      <div
                        key={member.user_id}
                        className="flex items-center justify-between gap-4 last:border-0"
                        style={{
                          borderBottomColor: color ? `${color}30` : "#443b54",
                          borderBottomWidth: "1px",
                        }}
                      >
                        <div className="flex-1">
                          <MemberRow
                            member={member}
                            showActions={false}
                          />
                        </div>
                        {(courseData?.user_role === "admin" || courseData?.user_role === "moderator") && (
                          <div className="pr-4 sm:pr-5">
                            <MemberActionsMenu
                              member={member}
                              currentUserId={currentUserId}
                              onRoleUpdate={handleRoleUpdate}
                              onStatusUpdate={handleStatusUpdate}
                              onExpel={handleExpel}
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Students Section */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-[#a79db9] text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                    {courseLabels.members.students}
                    <span className="bg-[#2e2839] text-white px-2 py-0.5 rounded-full text-[10px] border border-[#443b54]">
                      {students.length}
                    </span>
                  </h3>
                  {students.length > 0 && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleExport}
                        className="text-[#a79db9] text-xs hover:text-white underline decoration-dashed underline-offset-4 transition-colors"
                      >
                        {courseLabels.members.exportButton}
                      </button>
                    </div>
                  )}
                </div>

                {students.length === 0 ? (
                  <div
                    className="rounded-xl border p-8 flex flex-col items-center justify-center gap-3 text-center min-h-[200px]"
                    style={{
                      background: color
                        ? `linear-gradient(135deg, ${color}08 0%, #2e2839 100%)`
                        : "#2e2839",
                      borderColor: color ? `${color}40` : "#443b54",
                    }}
                  >
                    <p className="text-[#a79db9] text-sm">{courseLabels.members.noMembers}</p>
                  </div>
                ) : (
                  <>
                    <div
                      className="rounded-xl border overflow-hidden"
                      style={{
                        background: color
                          ? `linear-gradient(135deg, ${color}10 0%, #2e2839 100%)`
                          : "#2e2839",
                        borderColor: color ? `${color}40` : "#443b54",
                      }}
                    >
                      {/* Desktop Header */}
                      <div
                        className="hidden md:grid grid-cols-12 gap-4 px-4 py-3 border-b text-xs font-bold text-[#a79db9] uppercase tracking-wider rounded-t-xl"
                        style={{
                          backgroundColor: color ? `${color}15` : "#1e1b29",
                          borderBottomColor: color ? `${color}40` : "#443b54",
                        }}
                      >
                        <div className="col-span-5">Estudiante</div>
                        <div className="col-span-3">Estado</div>
                        <div className="col-span-3">Último acceso</div>
                        <div className="col-span-1 text-right">Acciones</div>
                      </div>

                      {/* Student Rows */}
                      {paginatedStudents.map((member) => {
                        const initials = getInitials(member.name);
                        const avatarColor = getAvatarColor(initials);
                        const lastAccess = formatRelativeTime(member.joined_at);

                        return (
                          <div
                            key={member.user_id}
                            className="p-4 md:py-3 md:px-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center last:border-0 transition-colors group"
                            style={{
                              borderBottomColor: color ? `${color}30` : "#443b54",
                              borderBottomWidth: "1px",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = color
                                ? `${color}15`
                                : "#362f43";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = "transparent";
                            }}
                          >
                            <div className="col-span-1 md:col-span-5 flex items-center gap-3 sm:gap-4">
                              <div
                                className={`size-10 sm:size-12 rounded-full ${avatarColor} flex items-center justify-center text-white text-xs sm:text-sm font-bold shadow-sm flex-shrink-0`}
                              >
                                {initials}
                              </div>
                              <div className="min-w-0 flex-1">
                                <h4 className="text-white font-bold text-sm truncate">{member.name}</h4>
                                <p className="text-[#a79db9] text-xs truncate">{member.email}</p>
                              </div>
                            </div>
                            <div className="col-span-1 md:col-span-3 flex items-center">
                              <MemberStatusBadge status={member.status} />
                            </div>
                            <div className="col-span-1 md:col-span-3 text-xs sm:text-sm text-[#a79db9]">
                              {lastAccess}
                            </div>
                            <div className="col-span-1 md:col-span-1 flex justify-end">
                              {(courseData?.user_role === "admin" || courseData?.user_role === "moderator") ? (
                                <MemberActionsMenu
                                  member={member}
                                  currentUserId={currentUserId}
                                  onRoleUpdate={handleRoleUpdate}
                                  onStatusUpdate={handleStatusUpdate}
                                  onExpel={handleExpel}
                                />
                              ) : null}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#443b54] pt-4 mt-4">
                        <p className="text-xs sm:text-sm text-[#a79db9]">
                          {courseLabels.members.showing(
                            (currentPage - 1) * membersPerPage + 1,
                            Math.min(currentPage * membersPerPage, students.length),
                            students.length
                          )}
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="px-4 py-2 rounded-lg border text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            style={{
                              backgroundColor: color ? `${color}10` : "#2e2839",
                              borderColor: color ? `${color}40` : "#443b54",
                              color: "#a79db9",
                            }}
                            onMouseEnter={(e) => {
                              if (!e.currentTarget.disabled) {
                                e.currentTarget.style.color = "white";
                                e.currentTarget.style.backgroundColor = color
                                  ? `${color}20`
                                  : "#362f43";
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (!e.currentTarget.disabled) {
                                e.currentTarget.style.color = "#a79db9";
                                e.currentTarget.style.backgroundColor = color
                                  ? `${color}10`
                                  : "#2e2839";
                              }
                            }}
                          >
                            Anterior
                          </button>
                          <button
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="px-4 py-2 rounded-lg border text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            style={{
                              backgroundColor: color ? `${color}10` : "#2e2839",
                              borderColor: color ? `${color}40` : "#443b54",
                              color: "#a79db9",
                            }}
                            onMouseEnter={(e) => {
                              if (!e.currentTarget.disabled) {
                                e.currentTarget.style.color = "white";
                                e.currentTarget.style.backgroundColor = color
                                  ? `${color}20`
                                  : "#362f43";
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (!e.currentTarget.disabled) {
                                e.currentTarget.style.color = "#a79db9";
                                e.currentTarget.style.backgroundColor = color
                                  ? `${color}10`
                                  : "#2e2839";
                              }
                            }}
                          >
                            Siguiente
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

      {/* Modal de invitación */}
      <InvitationModal
        isOpen={isInvitationModalOpen}
        onClose={() => setIsInvitationModalOpen(false)}
        courseId={courseId}
      />
    </div>
  );
}

