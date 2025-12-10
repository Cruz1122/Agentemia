"use client";

import { useState, useEffect } from "react";
import { Copy, Check, Loader2 } from "lucide-react";
import { Modal } from "@/components/common/Modal";
import { generateInvitationLink } from "@/lib/api/courses";
import { courseLabels } from "@/labels/course";
import { getErrorMessage } from "@/utils/errorMessages";
import { useToast } from "@/hooks/useToast";

interface InvitationModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseId: string;
}

export function InvitationModal({ isOpen, onClose, courseId }: InvitationModalProps) {
  const [invitationLink, setInvitationLink] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState<string>("");
  const toast = useToast();

  useEffect(() => {
    if (isOpen && courseId) {
      loadInvitationLink();
    } else {
      // Reset state when modal closes
      setInvitationLink("");
      setIsCopied(false);
      setError("");
    }
  }, [isOpen, courseId]);

  const loadInvitationLink = async () => {
    try {
      setIsLoading(true);
      setError("");
      const response = await generateInvitationLink(courseId);
      // Construir la URL completa
      const fullLink = `${window.location.origin}${response.invitation_link}`;
      setInvitationLink(fullLink);
    } catch (err) {
      const errorMessage = getErrorMessage(err, courseLabels.members.invitation.generateError);
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(invitationLink);
      setIsCopied(true);
      toast.success(courseLabels.members.invitation.copied);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      toast.error("Error al copiar el enlace");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={courseLabels.members.invitation.title}
      subtitle={courseLabels.members.invitation.subtitle}
      maxWidth="md"
    >
      <div className="flex flex-col gap-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {courseLabels.members.invitation.linkLabel}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={invitationLink}
                  className="flex-1 px-4 py-2 bg-slate-50 dark:bg-surface-dark border border-slate-200 dark:border-border-dark rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <button
                  onClick={handleCopy}
                  disabled={!invitationLink || isCopied}
                  className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm font-medium"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{courseLabels.members.invitation.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>{courseLabels.members.invitation.copyButton}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {courseLabels.members.invitation.note}
            </p>
          </>
        )}
      </div>
    </Modal>
  );
}

