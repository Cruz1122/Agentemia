"use client";

/**
 * Página de login.
 * Author: @Cruz1122
 * Version: 0.1.0
 */
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useState } from "react";
import { GraduationCap, Loader2, Mail } from "lucide-react";
import { login, ApiError } from "@/lib/api/auth";
import { authLabels } from "@/labels";
import { loginSchema } from "@/lib/validations/auth";
import { useFormValidation } from "@/hooks/useFormValidation";
import { AGBrandingPanel } from "@/components/auth/AGBrandingPanel";
import { AGAuthCard } from "@/components/auth/AGAuthCard";
import { AGFormField } from "@/components/auth/AGFormField";
import { AGPasswordField } from "@/components/auth/AGPasswordField";
import { AGCheckbox } from "@/components/auth/AGCheckbox";
import { useToast } from "@/hooks/useToast";
import { getErrorMessage } from "@/utils/errorMessages";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect");
  const [rememberMe, setRememberMe] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  // Hook de validación del formulario
  const form = useFormValidation({
    schema: loginSchema,
    initialValues: {
      email: "",
      password: "",
    },
    onSubmit: async (values) => {
      setFormError(null);
      try {
        setIsLoading(true);
        await login({
          email: values.email,
          password: values.password,
        });
        toast.success("Sesión iniciada correctamente");
        // Redirigir a la URL especificada o a home por defecto
        if (redirectTo) {
          // Si hay un redirect, añadir parámetro para indicar que venimos del login
          const separator = redirectTo.includes("?") ? "&" : "?";
          router.push(`${redirectTo}${separator}from=login`);
        } else {
          router.push("/");
        }
      } catch (err) {
        // Manejar errores del servidor
        const errorMessage = getErrorMessage(err, authLabels.invalidCredentials);
        
        if (err instanceof ApiError) {
          if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
            // Mapear errores del servidor a los campos correspondientes
            form.setServerErrors(err.fieldErrors);
          }
          if (err.generalError) {
            setFormError(err.generalError);
          }
        } else {
          setFormError(errorMessage);
        }
        
        // Mostrar toast de error solo si no hay errores de campo específicos
        if (!(err instanceof ApiError && err.fieldErrors && Object.keys(err.fieldErrors).length > 0)) {
          toast.error(errorMessage);
        }
        
        throw err; // Re-lanzar para que el hook maneje el estado de isSubmitting
      } finally {
        setIsLoading(false);
      }
    },
  });

  // Obtener valores con tipos seguros
  const email = (form.values.email as string) || "";
  const password = (form.values.password as string) || "";

  const labels = authLabels;
  const submitting = isLoading || form.isSubmitting;

  return (
    <div className="flex h-screen w-full flex-row overflow-hidden">
      {/* Left Column: Branding Panel - Oculto en móviles */}
      <AGBrandingPanel />

      {/* Right Column: Login Form */}
      <div className="flex w-full lg:w-[45%] flex-col items-center justify-center p-8 md:p-14 bg-background-light dark:bg-background-dark relative overflow-y-auto">
        {/* Mobile Logo */}
        <div className="lg:hidden absolute top-6 left-6 flex items-center gap-3 text-white">
          <div className="size-6 text-primary">
            <GraduationCap className="w-full h-full" />
          </div>
          <h2 className="text-white text-lg font-bold">{labels.appName}</h2>
        </div>

        {/* Login Card */}
        <div className="w-full max-w-[560px]">
          <AGAuthCard
            title={labels.loginTitle}
            subtitle={labels.loginSubtitle}
            error={formError}
            footerText={labels.noAccount}
            footerLinkText={labels.createAccount}
            footerLinkHref="/register"
            buttons={
              <button
                type="submit"
                form="login-form"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 px-4 text-white text-sm font-medium transition-all hover:bg-primary/90 focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background-dark active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {submitting ? labels.loading : labels.loginButton}
              </button>
            }
          >
            <form id="login-form" className="flex flex-col gap-5" onSubmit={form.handleSubmit} noValidate>
              {/* Email Field */}
              <AGFormField
                label={labels.emailLabel}
                icon={Mail}
                type="email"
                name="email"
                placeholder={labels.emailPlaceholder}
                value={email}
                onChange={form.handleChange("email")}
                onBlur={form.handleBlur("email")}
                error={form.touched.has("email") ? form.errors.email : undefined}
              />

              {/* Password Field */}
              <AGPasswordField
                label={labels.passwordLabel}
                name="password"
                placeholder={labels.passwordPlaceholder}
                value={password}
                onChange={form.handleChange("password")}
                onBlur={form.handleBlur("password")}
                error={form.touched.has("password") ? form.errors.password : undefined}
              />

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between mt-1">
                <AGCheckbox
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  label={labels.rememberMe}
                  className="bg-transparent"
                />
                <Link
                  href="#"
                  className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                >
                  {labels.forgotPassword}
                </Link>
              </div>
            </form>
          </AGAuthCard>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen w-full flex-row overflow-hidden">
        <AGBrandingPanel />
        <div className="flex w-full lg:w-[45%] flex-col items-center justify-center p-8 md:p-14 bg-background-light dark:bg-background-dark">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
