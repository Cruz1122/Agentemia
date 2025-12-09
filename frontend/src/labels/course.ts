export const courseLabels = {
  header: {
    period: "Período",
    role: "Rol",
  },
  errors: {
    forbidden: {
      title: "Acceso denegado",
      message: "No perteneces a esta materia",
      description: "No tienes permiso para acceder a esta materia. Contacta al administrador si crees que esto es un error.",
    },
    notFound: {
      title: "Materia no encontrada",
      message: "La materia que buscas no existe o ha sido eliminada",
      description: "Verifica que la URL sea correcta o regresa a la página principal.",
    },
    generic: {
      title: "Error al cargar la materia",
      message: "Ocurrió un error al cargar la información de la materia",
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
    message: "Cargando información de la materia...",
  },
} as const;

export type CourseLabels = typeof courseLabels;

