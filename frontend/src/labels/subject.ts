export const subjectLabels = {
  modal: {
    create: {
      title: "Crear materia",
      subtitle: "Define la información básica para empezar a usar esta materia.",
    },
    edit: {
      title: "Editar materia",
      subtitle: "Actualiza la información de esta materia.",
    },
  },
  form: {
    basicInfo: {
      title: "Información básica",
      name: {
        label: "Nombre de la materia",
        placeholder: "Arquitectura de Computadores",
        required: true,
      },
      code: {
        label: "Código de la materia",
        placeholder: "ARQ-301",
      },
      period: {
        label: "Periodo",
        placeholder: "Seleccionar periodo",
        required: true,
      },
      description: {
        label: "Descripción corta",
        placeholder: "Describe brevemente la materia (ej. contenidos principales, nivel, etc.)",
      },
    },
    access: {
      title: "Acceso y visibilidad",
      type: {
        label: "Tipo de materia",
        private: "Privada",
        public: "Pública",
        privateHelp: "Solo se accede con código o enlace de invitación.",
        publicHelp: "Cualquiera con enlace puede unirse.",
      },
      invitationCode: {
        label: "Código de invitación",
        placeholder: "ARQ-301-2025-1",
        generate: "Generar",
        regenerate: "Regenerar código",
        readonly: "Código actual",
      },
      color: {
        label: "Color de la materia",
        optional: "(opcional)",
      },
      icon: {
        label: "Icono de la materia",
        optional: "(opcional)",
      },
    },
    advanced: {
      title: "Acciones avanzadas",
      expand: "Ver acciones avanzadas",
      delete: {
        label: "Eliminar materia",
        warning: "Esta acción no se puede deshacer.",
      },
    },
  },
  footer: {
    create: {
      help: "Podrás cambiar estos datos más adelante desde la configuración de la materia.",
      cancel: "Cancelar",
      submit: "Crear materia",
    },
    edit: {
      help: "Los cambios se aplican inmediatamente para todos los integrantes de la materia.",
      cancel: "Cancelar",
      submit: "Guardar cambios",
    },
  },
} as const;

export type SubjectLabels = typeof subjectLabels;


