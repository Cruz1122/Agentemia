export const subjectLabels = {
  modal: {
    create: {
      title: "Crear curso",
      subtitle: "Define la información básica para empezar a usar este curso.",
    },
    edit: {
      title: "Editar curso",
      subtitle: "Actualiza la información de este curso.",
    },
  },
  form: {
    basicInfo: {
      title: "Información básica",
      name: {
        label: "Nombre del curso",
        placeholder: "Arquitectura de Computadores",
        required: true,
      },
      code: {
        label: "Código del curso",
        placeholder: "ARQ-301",
      },
      period: {
        label: "Periodo",
        placeholder: "Seleccionar periodo",
        required: true,
      },
      description: {
        label: "Descripción corta",
        placeholder: "Describe brevemente el curso (ej. contenidos principales, nivel, etc.)",
      },
    },
    access: {
      title: "Acceso y visibilidad",
      type: {
        label: "Tipo de curso",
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
        description: "Comparte este enlace para que otros puedan unirse al curso privado.",
        generate: "Generar enlace",
        regenerate: "Regenerar enlace",
        copy: "Copiar enlace",
        copied: "Enlace copiado",
        loading: "Generando enlace...",
        error: "Error al generar el enlace",
        empty: "No hay enlace generado. Haz clic en 'Generar enlace' para crear uno.",
      },
      color: {
        label: "Color del curso",
        optional: "(opcional)",
      },
      icon: {
        label: "Icono del curso",
        optional: "(opcional)",
      },
    },
    advanced: {
      title: "Acciones avanzadas",
      expand: "Ver acciones avanzadas",
      delete: {
        label: "Eliminar curso",
        warning: "Esta acción no se puede deshacer.",
      },
    },
  },
  footer: {
    create: {
      help: "Podrás cambiar estos datos más adelante desde la configuración del curso.",
      cancel: "Cancelar",
      submit: "Crear",
    },
    edit: {
      help: "Los cambios se aplican inmediatamente para todos los integrantes del curso.",
      cancel: "Cancelar",
      submit: "Guardar cambios",
    },
  },
} as const;

export type SubjectLabels = typeof subjectLabels;


