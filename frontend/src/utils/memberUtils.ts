/**
 * Utilidades para manejo de miembros del curso.
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */

/**
 * Genera las iniciales de un nombre para usar en avatares.
 */
export function getInitials(name: string): string {
  if (!name || name.trim().length === 0) {
    return "??";
  }

  const parts = name.trim().split(/\s+/);
  
  if (parts.length === 1) {
    // Si solo hay una palabra, tomar las primeras 2 letras
    return parts[0].substring(0, 2).toUpperCase();
  }
  
  // Si hay múltiples palabras, tomar la primera letra de las primeras dos
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Obtiene un color de avatar basado en las iniciales.
 * Usa un hash simple para generar un color consistente.
 */
export function getAvatarColor(initials: string): string {
  const colors = [
    "bg-emerald-600",
    "bg-blue-600",
    "bg-purple-600",
    "bg-orange-600",
    "bg-pink-600",
    "bg-indigo-600",
    "bg-teal-600",
    "bg-red-600",
    "bg-yellow-600",
    "bg-cyan-600",
  ];

  // Hash simple basado en las iniciales
  let hash = 0;
  for (let i = 0; i < initials.length; i++) {
    hash = initials.charCodeAt(i) + ((hash << 5) - hash);
  }

  const index = Math.abs(hash) % colors.length;
  return colors[index];
}

/**
 * Formatea una fecha a una representación relativa (ej: "Hace 2 horas", "Ayer").
 */
export function formatRelativeTime(dateString: string | null): string {
  if (!dateString) {
    return "Nunca";
  }

  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    const diffWeeks = Math.floor(diffDays / 7);

    if (diffSecs < 60) {
      return "Hace unos momentos";
    } else if (diffMins < 60) {
      return diffMins === 1 ? "Hace 1 minuto" : `Hace ${diffMins} minutos`;
    } else if (diffHours < 24) {
      return diffHours === 1 ? "Hace 1 hora" : `Hace ${diffHours} horas`;
    } else if (diffDays === 1) {
      return "Ayer";
    } else if (diffDays < 7) {
      return `Hace ${diffDays} días`;
    } else if (diffWeeks === 1) {
      return "Hace 1 semana";
    } else if (diffWeeks < 4) {
      return `Hace ${diffWeeks} semanas`;
    } else {
      // Si es más antiguo, mostrar la fecha formateada
      return date.toLocaleDateString("es-ES", {
        day: "numeric",
        month: "short",
        year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
      });
    }
  } catch (error) {
    return "Fecha inválida";
  }
}

/**
 * Obtiene el color del badge de estado según el status.
 */
export function getStatusBadgeColor(status: "active" | "inactive"): {
  bg: string;
  text: string;
  border: string;
  dot: string;
} {
  if (status === "active") {
    return {
      bg: "bg-green-500/10",
      text: "text-green-400",
      border: "border-green-500/20",
      dot: "bg-green-400",
    };
  } else {
    return {
      bg: "bg-red-500/10",
      text: "text-red-400",
      border: "border-red-500/20",
      dot: "bg-red-400",
    };
  }
}

