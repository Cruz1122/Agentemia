export const homeLabels = {
  search: {
    placeholder: "Buscar por nombre, código o profesor...",
  },
  actions: {
    createSubject: "Crear asignatura",
    joinWithCode: "Unirme con código",
  },
  emptyState: {
    title: "Aún no tienes asignaturas registradas",
    description:
      "Crea una asignatura o únete a una con código para empezar a organizar tu estudio de manera eficiente.",
    createButton: "Crear asignatura",
    joinButton: "Unirme con código",
  },
  addCard: {
    title: "Añadir nueva asignatura",
    description: "Inscríbete o crea un nuevo curso para este período",
  },
  subjectCard: {
    progress: "Progreso general",
    nextEvent: "Próximo evento",
  },
  status: {
    active: "Activo",
    pending: "Pendiente",
    delayed: "Retrasado",
  },
  roles: {
    student: "Estudiante",
    listener: "Oyente",
    assistant: "Ayudante",
  },
  membershipRoles: {
    user: "Miembro",
    moderator: "Moderador",
    admin: "Administrador",
  },
  events: {
    exam: "Próximo evento",
    assignment: "Entrega",
    lab: "Laboratorio",
    oral: "Examen Oral",
    warning: "Atención",
    event: "Próximo evento",
  },
} as const;

export type HomeLabels = typeof homeLabels;


