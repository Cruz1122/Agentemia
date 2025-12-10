import * as XLSX from "xlsx";
import { CourseMemberResponse } from "@/lib/api/courses";
import { courseLabels } from "@/labels/course";

/**
 * Exporta la lista de miembros a un archivo Excel
 */
export function exportMembersToExcel(
  members: CourseMemberResponse[],
  courseName: string
): void {
  // Preparar los datos para Excel
  const data = members.map((member) => ({
    Nombre: member.name,
    Email: member.email,
    Rol: getRoleLabel(member.role),
    Estado: getStatusLabel(member.status),
    "Fecha de ingreso": member.joined_at
      ? new Date(member.joined_at).toLocaleDateString("es-ES", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "N/A",
  }));

  // Crear un libro de trabajo
  const workbook = XLSX.utils.book_new();

  // Crear una hoja de trabajo con los datos
  const worksheet = XLSX.utils.json_to_sheet(data);

  // Ajustar el ancho de las columnas
  const columnWidths = [
    { wch: 30 }, // Nombre
    { wch: 35 }, // Email
    { wch: 15 }, // Rol
    { wch: 12 }, // Estado
    { wch: 20 }, // Fecha de ingreso
  ];
  worksheet["!cols"] = columnWidths;

  // Agregar la hoja al libro
  XLSX.utils.book_append_sheet(workbook, worksheet, "Integrantes");

  // Generar el nombre del archivo
  const fileName = `${courseName}_Integrantes_${new Date().toISOString().split("T")[0]}.xlsx`;

  // Escribir el archivo
  XLSX.writeFile(workbook, fileName);
}

function getRoleLabel(role: "user" | "moderator" | "admin"): string {
  switch (role) {
    case "admin":
      return courseLabels.members.roles.admin;
    case "moderator":
      return courseLabels.members.roles.moderator;
    case "user":
      return courseLabels.members.roles.user;
    default:
      return role;
  }
}

function getStatusLabel(status: "active" | "inactive"): string {
  switch (status) {
    case "active":
      return courseLabels.members.status.active;
    case "inactive":
      return courseLabels.members.status.inactive;
    default:
      return status;
  }
}

