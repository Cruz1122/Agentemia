export const courseLabels = {
  header: {
    period: "Período",
    role: "Rol",
  },
  errors: {
    forbidden: {
      title: "Acceso denegado",
      message: "No perteneces a este curso",
      description: "No tienes permiso para acceder a este curso. Contacta al administrador si crees que esto es un error.",
    },
    notFound: {
      title: "Curso no encontrado",
      message: "El curso que buscas no existe o ha sido eliminado",
      description: "Verifica que la URL sea correcta o regresa a la página principal.",
    },
    generic: {
      title: "Error al cargar el curso",
      message: "Ocurrió un error al cargar la información del curso",
      description: "Por favor, intenta de nuevo más tarde.",
    },
  },
  members: {
    professor: "Profesor",
    professors: "Profesores",
    students: "Estudiantes",
    moderators: "Moderadores",
    admins: "Administradores",
    count: (count: number) => `${count} ${count === 1 ? "miembro" : "miembros"}`,
    searchPlaceholder: "Buscar por nombre, correo o rol...",
    inviteButton: "Invitar integrantes",
    exportButton: "Exportar lista",
    filterButton: "Filtrar",
    showing: (from: number, to: number, total: number) => `Mostrando ${from}-${to} de ${total} estudiantes`,
    noMembers: "No hay miembros en este curso",
    loading: "Cargando miembros...",
    error: "Error al cargar los miembros",
    status: {
      active: "Activo",
      inactive: "Inactivo",
      offline: "Offline",
    },
    roles: {
      admin: "ADMIN",
      moderator: "MODERADOR",
      user: "ESTUDIANTE",
      professor: "Profesor Titular",
      adjunct: "Profesor Adjunto",
      delegate: "DELEGADO",
    },
    actions: {
      ascend: "Ascender",
      descend: "Descender",
      ban: "Vetar",
      unban: "Quitar veto",
      expel: "Expulsar",
      promoteToModerator: "Ascender a Moderador",
      promoteToAdmin: "Ascender a Administrador",
      demoteToUser: "Descender a Estudiante",
      demoteToModerator: "Descender a Moderador",
      confirmAscendToAdmin: {
        title: "Confirmar ascenso a Administrador",
        message: "¿Estás seguro de que deseas ascender a este usuario a Administrador? Los administradores tienen acceso completo al curso y pueden gestionar todos los miembros.",
        confirm: "Sí, ascender",
        cancel: "Cancelar",
      },
      confirmBan: {
        title: "Confirmar veto",
        message: "¿Estás seguro de que deseas vetar a este usuario? El usuario no podrá acceder al curso hasta que sea reactivado.",
        confirm: "Sí, vetar",
        cancel: "Cancelar",
      },
      confirmExpel: {
        title: "Confirmar expulsión",
        message: "¿Estás seguro de que deseas expulsar a este usuario? Esta acción eliminará permanentemente su membresía del curso.",
        confirm: "Sí, expulsar",
        cancel: "Cancelar",
      },
      success: {
        roleUpdated: "Rol actualizado exitosamente",
        statusUpdated: "Status actualizado exitosamente",
        memberExpelled: "Miembro expulsado exitosamente",
      },
      error: {
        roleUpdateFailed: "Error al actualizar el rol",
        statusUpdateFailed: "Error al actualizar el status",
        expelFailed: "Error al expulsar al miembro",
      },
    },
    invitation: {
      title: "Invitar integrantes",
      subtitle: "Comparte este enlace para invitar integrantes al curso",
      linkLabel: "Enlace de invitación",
      copyButton: "Copiar enlace",
      copied: "¡Enlace copiado!",
      generateError: "Error al generar el enlace de invitación",
      note: "Solo los administradores y moderadores pueden generar enlaces de invitación",
    },
  },
  info: {
    description: "Descripción",
    visibility: {
      label: "Visibilidad",
      public: "Pública",
      private: "Privada",
    },
  },
  loading: {
    message: "Cargando información del curso...",
  },
  tabs: {
    home: "Home",
    material: "Material",
    events: "Eventos",
    members: "Integrantes",
    settings: "Configuración",
  },
  home: {
    emptyStudyPlan: {
      title: "Aún no tienes un plan de estudio",
      description: "Crear un plan te ayudará a organizar tus sesiones de estudio, seguir tu progreso y asegurar que cubres todos los temas antes del examen.",
      createButton: "Crear plan de estudio",
      seeDeliverables: "Quiero ver antes los entregables",
    },
    nextSessions: {
      title: "Próximas sesiones",
      empty: {
        title: "No hay sesiones programadas",
        description: "Crea un plan de estudio para empezar a agendar sesiones.",
      },
    },
    quickStatus: {
      title: "Estado rápido",
      progress: "Progreso general",
      pendingSessions: "Sesiones pendientes",
      nextMilestone: "Próximo Hito",
      priorityAreas: "Áreas prioritarias",
    },
    upcomingEvents: {
      title: "Próximos Eventos",
      seeAll: "Ver todos los eventos",
    },
  },
} as const;

export type CourseLabels = typeof courseLabels;

