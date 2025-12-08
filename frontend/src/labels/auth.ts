export const authLabels = {
  // Títulos de páginas
  loginTitle: "Inicia sesión",
  registerTitle: "Crea tu cuenta",
  
  // Subtítulos
  loginSubtitle: "Ingresa con tu correo y contraseña para continuar.",
  registerSubtitle: "Completa tus datos para crear tu cuenta y comenzar.",
  
  // Labels de formulario
  emailLabel: "Correo electrónico",
  emailPlaceholder: "tu@correo.com",
  emailInstitutionalLabel: "Correo electrónico",
  emailInstitutionalPlaceholder: "tu@correo.com",
  passwordLabel: "Contraseña",
  passwordPlaceholder: "••••••••",
  confirmPasswordLabel: "Confirmar contraseña",
  firstNameLabel: "Nombres",
  firstNamePlaceholder: "Ej. Juan Carlos",
  lastNameLabel: "Apellidos",
  lastNamePlaceholder: "Ej. Pérez López",
  profileTypeLabel: "Tipo de cuenta",
  profileTypeHelp: "Selecciona cómo usarás la plataforma.",
  
  // Opciones de rol
  studentOption: "Estudiante",
  teacherOption: "Profesor",
  
  // Checkbox y recordar
  rememberMe: "Recordarme",
  forgotPassword: "¿Olvidaste tu contraseña?",
  acceptTerms: "Acepto los",
  termsAndConditions: "términos y condiciones",
  and: "y la",
  privacyPolicy: "política de privacidad",
  
  // Botones
  loginButton: "Entrar",
  registerButton: "Crear cuenta",
  next: "Siguiente",
  back: "Atrás",
  
  // Enlaces footer
  noAccount: "¿No tienes cuenta?",
  createAccount: "Crear una cuenta",
  hasAccount: "¿Ya tienes una cuenta?",
  signIn: "Inicia sesión",
  
  // Branding panel - Login
  brandingTitle: "Planifica tus materias sin perderte",
  brandingDescription: "Organiza tu carga académica de forma sencilla. Todo lo que necesitas para tu éxito académico en un solo lugar.",
  feature1Title: "Organiza tus horarios",
  feature1Description: "Visualiza tus clases y fechas importantes de forma clara.",
  feature2Title: "Sigue tu progreso",
  feature2Description: "Mantén el control de tus avances en cada materia.",
  feature3Title: "Recibe recordatorios",
  feature3Description: "Nunca olvides una entrega importante.",
  
  // Branding panel - Register
  brandingTitleRegister: "Planifica tus materias sin perderte",
  brandingDescriptionRegister: "Una plataforma sencilla para organizar tus horarios, seguir tu progreso y alcanzar tus metas académicas.",
  featureRegister1: "Organiza tus horarios fácilmente",
  featureRegister2: "Sigue tu progreso en tiempo real",
  featureRegister3: "Recibe sugerencias de estudio",
  
  // Copyright
  copyright: "© 2025 Agentemia. Todos los derechos reservados.",
  copyrightRegister: "© 2025 Agentemia. Todos los derechos reservados.",
  
  // Mensajes de error/validación
  invalidCredentials: "Credenciales inválidas",
  emailExists: "El email ya está registrado",
  logoutSuccess: "Sesión cerrada correctamente",
  sessionExpired: "Tu sesión ha expirado, por favor inicia sesión nuevamente",
  loading: "Cargando...",
  
  // App name
  appName: "Agentemia",
  appNameRegister: "Agentemia",
} as const;

export type AuthLabels = typeof authLabels;
