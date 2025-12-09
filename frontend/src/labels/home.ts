export const homeLabels = {
  search: {
    placeholder: "Buscar por nombre, código o profesor...",
  },
  actions: {
    createSubject: "Crear curso",
    joinWithCode: "Unirme con código",
  },
  emptyState: {
    title: "Aún no tienes cursos registrados",
    description:
      "Crea un curso o únete a uno con código para empezar a organizar tu estudio de manera eficiente.",
    createButton: "Crear curso",
    joinButton: "Unirme con código",
  },
  addCard: {
    title: "Añadir nuevo curso",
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
  joinModal: {
    title: "Unirse a un curso",
    description: "Ingresa el código de invitación para unirte",
    codePlaceholder: "Ej: ABCD-1234",
    joinButton: "Unirme",
    cancelButton: "Cancelar",
    success: "Te has unido exitosamente al curso",
    error: {
      invalidCode: "El código de invitación ingresado no es válido",
      courseNotFound: "No se encontró un curso con ese código de invitación",
      banned: "No puedes unirte a este curso. Has sido vetado.",
      alreadyMember: "Ya eres miembro de este curso",
      generic: "Error al unirse al curso. Por favor, intenta de nuevo.",
    },
  },
} as const;

export type HomeLabels = typeof homeLabels;


