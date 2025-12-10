"use client";

import { useState } from "react";
import { ArrowUp, ArrowDown, Ban, UserX, AlertTriangle } from "lucide-react";
import { CourseMemberResponse } from "@/lib/api/courses";
import { courseLabels } from "@/labels/course";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/common/Button";

interface MemberActionsMenuProps {
  member: CourseMemberResponse;
  currentUserId?: string;
  onRoleUpdate: (userId: string, role: "user" | "moderator" | "admin") => Promise<void>;
  onStatusUpdate: (userId: string, status: "active" | "inactive") => Promise<void>;
  onExpel: (userId: string) => Promise<void>;
}

export function MemberActionsMenu({
  member,
  currentUserId,
  onRoleUpdate,
  onStatusUpdate,
  onExpel,
}: MemberActionsMenuProps) {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: "ascendToAdmin" | "ban" | "expel";
    handler: () => Promise<void>;
  } | null>(null);

  // No mostrar acciones si es el usuario actual
  if (currentUserId === member.user_id) {
    return null;
  }

  const handleAscend = async (newRole: "moderator" | "admin") => {
    if (newRole === "admin") {
      setConfirmAction({
        type: "ascendToAdmin",
        handler: async () => {
          await onRoleUpdate(member.user_id, "admin");
          setShowConfirmModal(false);
        },
      });
      setShowConfirmModal(true);
    } else {
      await onRoleUpdate(member.user_id, newRole);
    }
  };

  const handleDescend = async (newRole: "user" | "moderator") => {
    if (currentUserId === member.user_id) return;
    await onRoleUpdate(member.user_id, newRole);
  };

  const handleBan = async () => {
    if (currentUserId === member.user_id) return;
    
    setConfirmAction({
      type: "ban",
      handler: async () => {
        await onStatusUpdate(member.user_id, "inactive");
        setShowConfirmModal(false);
      },
    });
    setShowConfirmModal(true);
  };

  const handleUnban = async () => {
    if (currentUserId === member.user_id) return;
    await onStatusUpdate(member.user_id, "active");
  };

  const handleExpel = () => {
    if (currentUserId === member.user_id) return;
    
    setConfirmAction({
      type: "expel",
      handler: async () => {
        await onExpel(member.user_id);
        setShowConfirmModal(false);
      },
    });
    setShowConfirmModal(true);
  };

  const getConfirmModalContent = () => {
    if (!confirmAction) return null;

    switch (confirmAction.type) {
      case "ascendToAdmin":
        return {
          title: courseLabels.members.actions.confirmAscendToAdmin.title,
          message: courseLabels.members.actions.confirmAscendToAdmin.message,
          confirmText: courseLabels.members.actions.confirmAscendToAdmin.confirm,
          cancelText: courseLabels.members.actions.confirmAscendToAdmin.cancel,
        };
      case "ban":
        return {
          title: courseLabels.members.actions.confirmBan.title,
          message: courseLabels.members.actions.confirmBan.message,
          confirmText: courseLabels.members.actions.confirmBan.confirm,
          cancelText: courseLabels.members.actions.confirmBan.cancel,
        };
      case "expel":
        return {
          title: courseLabels.members.actions.confirmExpel.title,
          message: courseLabels.members.actions.confirmExpel.message,
          confirmText: courseLabels.members.actions.confirmExpel.confirm,
          cancelText: courseLabels.members.actions.confirmExpel.cancel,
        };
    }
  };

  const confirmContent = getConfirmModalContent();

  // Determinar qué acciones mostrar según el rol actual
  const canAscend = member.role === "user" || member.role === "moderator";
  const canDescend = member.role === "admin" || member.role === "moderator";
  const canBan = member.status === "active";
  const canUnban = member.status === "inactive";

  // Obtener el siguiente rol y tooltip para el botón de ascender
  const getAscendAction = () => {
    if (member.role === "user") {
      return {
        nextRole: "moderator" as const,
        tooltip: courseLabels.members.actions.promoteToModerator,
      };
    } else if (member.role === "moderator") {
      return {
        nextRole: "admin" as const,
        tooltip: courseLabels.members.actions.promoteToAdmin,
      };
    }
    return null;
  };

  const ascendAction = getAscendAction();

  return (
    <>
      <div className="flex items-center gap-1">
        {/* Ascender - Un solo botón que muta según el rol */}
        {canAscend && ascendAction && (
          <div className="relative group/ascend">
            <button
              onClick={() => handleAscend(ascendAction.nextRole)}
              className="size-8 flex items-center justify-center rounded-lg hover:bg-[#443b54] text-[#a79db9] hover:text-primary transition-colors"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-[#1e1b29] text-white text-xs rounded opacity-0 group-hover/ascend:opacity-100 pointer-events-none whitespace-nowrap border border-[#443b54] transition-opacity z-[100]">
              {ascendAction.tooltip}
            </span>
          </div>
        )}

        {/* Descender */}
        {canDescend && (
          <div className="relative group/descend">
            <button
              onClick={() => handleDescend(member.role === "admin" ? "moderator" : "user")}
              className="size-8 flex items-center justify-center rounded-lg hover:bg-[#443b54] text-[#a79db9] hover:text-primary transition-colors"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-[#1e1b29] text-white text-xs rounded opacity-0 group-hover/descend:opacity-100 pointer-events-none whitespace-nowrap border border-[#443b54] transition-opacity z-[100]">
              {member.role === "admin" ? courseLabels.members.actions.demoteToModerator : courseLabels.members.actions.demoteToUser}
            </span>
          </div>
        )}

        {/* Expulsar - Menos grave */}
        <div className="relative group/expel">
          <button
            onClick={handleExpel}
            className="size-8 flex items-center justify-center rounded-lg hover:bg-[#443b54] text-orange-400 hover:text-orange-300 transition-colors"
          >
            <UserX className="w-4 h-4" />
          </button>
          <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-[#1e1b29] text-white text-xs rounded opacity-0 group-hover/expel:opacity-100 pointer-events-none whitespace-nowrap border border-[#443b54] transition-opacity z-[100]">
            {courseLabels.members.actions.expel}
          </span>
        </div>

        {/* Vetar/Quitar veto - Más grave */}
        {canBan && (
          <div className="relative group/ban">
            <button
              onClick={handleBan}
              className="size-8 flex items-center justify-center rounded-lg hover:bg-[#443b54] text-red-400 hover:text-red-300 transition-colors"
            >
              <Ban className="w-4 h-4" />
            </button>
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-[#1e1b29] text-white text-xs rounded opacity-0 group-hover/ban:opacity-100 pointer-events-none whitespace-nowrap border border-[#443b54] transition-opacity z-[100]">
              {courseLabels.members.actions.ban}
            </span>
          </div>
        )}
        {canUnban && (
          <div className="relative group/unban">
            <button
              onClick={handleUnban}
              className="size-8 flex items-center justify-center rounded-lg hover:bg-[#443b54] text-green-400 hover:text-green-300 transition-colors"
            >
              <Ban className="w-4 h-4" />
            </button>
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-[#1e1b29] text-white text-xs rounded opacity-0 group-hover/unban:opacity-100 pointer-events-none whitespace-nowrap border border-[#443b54] transition-opacity z-[100]">
              {courseLabels.members.actions.unban}
            </span>
          </div>
        )}
      </div>

      {/* Modal de confirmación */}
      {showConfirmModal && confirmContent && confirmAction && (
        <Modal
          isOpen={showConfirmModal}
          onClose={() => {
            setShowConfirmModal(false);
            setConfirmAction(null);
          }}
          title={confirmContent.title}
          maxWidth="md"
        >
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-yellow-800 dark:text-yellow-200">{confirmContent.message}</p>
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => {
                  setShowConfirmModal(false);
                  setConfirmAction(null);
                }}
              >
                {confirmContent.cancelText}
              </Button>
              <Button
                variant="primary"
                onClick={confirmAction.handler}
              >
                {confirmContent.confirmText}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
