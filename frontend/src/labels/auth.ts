export const authLabels = {
  loginTitle: "Iniciar sesión",
  registerTitle: "Registrarse",
  emailLabel: "Email",
  passwordLabel: "Contraseña",
  nameLabel: "Nombre",
  profileTypeLabel: "Tipo de perfil",
  studentOption: "Estudiante",
  teacherOption: "Profesor",
  loginButton: "Iniciar sesión",
  registerButton: "Registrarse",
  invalidCredentials: "Credenciales inválidas",
  emailExists: "El email ya está registrado",
  logoutSuccess: "Sesión cerrada correctamente",
  sessionExpired: "Tu sesión ha expirado, por favor inicia sesión nuevamente",
  loading: "Cargando...",
} as const;

export type AuthLabels = typeof authLabels;
