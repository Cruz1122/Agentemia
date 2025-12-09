export const sidebarLabels = {
  appName: "Agentemia",
  nav: {
    home: "Inicio",
    calendar: "Calendario",
    stats: "Estadísticas",
    settings: "Configuración",
  },
  actions: {
    expand: "Expandir sidebar",
    collapse: "Colapsar sidebar",
    logout: "Cerrar sesión",
  },
} as const;

export type SidebarLabels = typeof sidebarLabels;


