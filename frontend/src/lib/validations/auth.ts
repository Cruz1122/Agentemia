/**
 * Esquemas de validación para autenticación usando Zod.
 * Sincronizados con las validaciones del backend (Pydantic).
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */
import { z } from "zod";

/**
 * Esquema base del paso 1 del registro (sin refines para poder hacer merge).
 */
const registerStep1BaseSchema = z.object({
  firstName: z.string().min(1, "Ingresa tus nombres"),
  lastName: z.string().min(1, "Ingresa tus apellidos"),
});

/**
 * Esquema de validación para el paso 1 del registro (nombres y apellidos).
 */
export const registerStep1Schema = registerStep1BaseSchema.refine(
  (data) => data.firstName.trim().length > 0,
  {
    message: "Ingresa tus nombres",
    path: ["firstName"],
  }
).refine(
  (data) => data.lastName.trim().length > 0,
  {
    message: "Ingresa tus apellidos",
    path: ["lastName"],
  }
);

/**
 * Esquema base del paso 2 del registro (sin refines para poder hacer merge).
 */
const registerStep2BaseSchema = z.object({
  email: z
    .string()
    .min(1, "El email es requerido")
    .email("Email inválido"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres"),
  confirmPassword: z.string().min(1, "Confirma tu contraseña"),
  terms: z.boolean(),
});

/**
 * Esquema de validación para el paso 2 del registro (email, contraseña, términos).
 */
export const registerStep2Schema = registerStep2BaseSchema
  .refine((data) => data.terms === true, {
    message: "Debes aceptar los términos y condiciones",
    path: ["terms"],
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

/**
 * Esquema completo de registro combinando ambos pasos.
 */
export const registerSchema = registerStep1BaseSchema
  .merge(registerStep2BaseSchema)
  .extend({
    profileType: z.enum(["student", "teacher"]).default("student"),
  })
  .refine((data) => data.firstName.trim().length > 0, {
    message: "Ingresa tus nombres",
    path: ["firstName"],
  })
  .refine((data) => data.lastName.trim().length > 0, {
    message: "Ingresa tus apellidos",
    path: ["lastName"],
  })
  .refine((data) => data.terms === true, {
    message: "Debes aceptar los términos y condiciones",
    path: ["terms"],
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

/**
 * Esquema de validación para login.
 */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "El email es requerido")
    .email("Email inválido"),
  password: z.string().min(1, "La contraseña no puede estar vacía"),
});

/**
 * Tipos TypeScript inferidos de los esquemas.
 */
export type RegisterStep1Input = z.infer<typeof registerStep1Schema>;
export type RegisterStep2Input = z.infer<typeof registerStep2Schema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

