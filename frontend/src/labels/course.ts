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
    students: "Estudiantes",
    moderators: "Moderadores",
    admins: "Administradores",
    count: (count: number) => `${count} ${count === 1 ? "miembro" : "miembros"}`,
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
} as const;

export type CourseLabels = typeof courseLabels;

