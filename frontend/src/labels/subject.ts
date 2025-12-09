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
        privateHelp: "Solo se accede con enlace de invitación.",
        publicHelp: "Cualquiera con código puede unirse.",
      },
      invitationCode: {
        label: "Código de invitación",
        placeholder: "ABCD-1234",
        generate: "Generar",
        regenerate: "Regenerar código",
        readonly: "Código actual",
      },
      invitationLink: {
        title: "Enlace de invitación",
        description: "Comparte este enlace para que otros puedan unirse a la materia privada.",
        generate: "Generar enlace",
        regenerate: "Regenerar enlace",
        copy: "Copiar enlace",
        copied: "Enlace copiado",
        loading: "Generando enlace...",
        error: "Error al generar el enlace",
        empty: "No hay enlace generado. Haz clic en 'Generar enlace' para crear uno.",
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


