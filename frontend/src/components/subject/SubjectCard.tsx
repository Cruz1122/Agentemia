"use client";

import { Subject, SubjectStatus, SubjectRole } from "@/types/subject";
import { Badge } from "@/components/common/Badge";
import { User, Calendar, FileText, Code, AlertTriangle, Mic } from "lucide-react";
import { homeLabels } from "@/labels/home";

interface SubjectCardProps {
  subject: Subject;
  onClick?: () => void;
}

const statusConfig: Record<
  SubjectStatus,
  { label: string; className: string; progressColor: string }
> = {
  active: {
    label: homeLabels.status.active,
    className: "bg-green-500/10 text-green-400 border-green-500/20",
    progressColor: "bg-primary",
  },
  pending: {
    label: homeLabels.status.pending,
    className: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    progressColor: "bg-yellow-500",
  },
  delayed: {
    label: homeLabels.status.delayed,
    className: "bg-red-500/10 text-red-400 border-red-500/20",
    progressColor: "bg-red-500",
  },
};

const roleLabels: Record<SubjectRole, string> = {
  student: homeLabels.roles.student,
  listener: homeLabels.roles.listener,
  assistant: homeLabels.roles.assistant,
};

const eventIcons: Record<string, { icon: typeof Calendar; label: string }> = {
  exam: { icon: Calendar, label: homeLabels.events.exam },
  assignment: { icon: FileText, label: homeLabels.events.assignment },
  lab: { icon: Code, label: homeLabels.events.lab },
  oral: { icon: Mic, label: homeLabels.events.oral },
  warning: { icon: AlertTriangle, label: homeLabels.events.warning },
  event: { icon: Calendar, label: homeLabels.events.event },
};

export function SubjectCard({ subject, onClick }: SubjectCardProps) {
  const status = statusConfig[subject.status];
  const eventConfig = subject.nextEvent
    ? eventIcons[subject.nextEvent.type] || eventIcons.event
    : null;
  const EventIcon = eventConfig?.icon || Calendar;

  return (
    <div
      className="group flex flex-col gap-5 rounded-xl bg-surface-dark p-5 border border-border-dark hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 cursor-pointer"
      onClick={onClick}
    >
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-bold text-white group-hover:text-primary transition-colors">
            {subject.name}
          </h3>
          <div className="flex items-center gap-2 text-xs font-medium text-text-secondary">
            <span className="uppercase tracking-wider">{subject.code}</span>
            <span className="w-1 h-1 rounded-full bg-text-secondary"></span>
            <span>{roleLabels[subject.role]}</span>
          </div>
        </div>
        <span
          className={`text-xs font-bold px-2.5 py-1 rounded-full border ${status.className}`}
        >
          {status.label}
        </span>
      </div>

      {/* Info */}
      <div className="flex items-center gap-2 text-sm text-text-secondary">
        <div className="size-8 rounded-full bg-background-dark flex items-center justify-center border border-border-dark">
          <User className="w-4 h-4" />
        </div>
        <span>{subject.professor}</span>
      </div>

      {/* Progress */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-xs font-medium text-text-secondary">
          <span>{homeLabels.subjectCard.progress}</span>
          <span className="text-white">{subject.progress}%</span>
        </div>
        <div className="h-2 w-full bg-background-dark rounded-full overflow-hidden border border-border-dark">
          <div
            className={`h-full ${status.progressColor} rounded-full transition-all duration-300`}
            style={{ width: `${subject.progress}%` }}
          />
        </div>
      </div>

      {/* Footer / Next Event */}
      {subject.nextEvent && (
        <div className="mt-auto pt-4 border-t border-border-dark flex items-start gap-3">
          <div className="bg-primary/10 text-primary p-2 rounded-lg shrink-0">
            <EventIcon className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-wide font-bold text-text-secondary">
              {eventConfig?.label || homeLabels.subjectCard.nextEvent}
            </span>
            <span className="text-sm font-medium text-white">
              {subject.nextEvent.title}
              {subject.nextEvent.time && ` - ${subject.nextEvent.time}`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

