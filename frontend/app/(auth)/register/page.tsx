"use client";

/**
 * Página de registro.
 * Author: @Cruz1122
 * Version: 0.1.0
 */
import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { GraduationCap, Loader2, Mail, User } from "lucide-react";
import { register, ApiError } from "@/lib/api/auth";
import { authLabels } from "@/labels";
import { registerStep1Schema, registerStep2Schema } from "@/lib/validations/auth";
import { useFormValidation } from "@/hooks/useFormValidation";
import { AGBrandingPanel } from "@/components/auth/AGBrandingPanel";
import { AGAuthCard } from "@/components/auth/AGAuthCard";
import { AGFormField } from "@/components/auth/AGFormField";
import { AGPasswordField } from "@/components/auth/AGPasswordField";
import { AGRoleSelector } from "@/components/auth/AGRoleSelector";
import { AGCheckbox } from "@/components/auth/AGCheckbox";
import { useToast } from "@/hooks/useToast";
import { getErrorMessage } from "@/utils/errorMessages";

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<0 | 1>(0);
  const [profileType, setProfileType] = useState<"student" | "teacher">("student");
  const [formError, setFormError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  // Hook para el paso 1 (nombres y apellidos)
  const step1Form = useFormValidation({
    schema: registerStep1Schema,
    initialValues: {
      firstName: "",
      lastName: "",
    },
  });

  // Hook para el paso 2 (email, contraseña, términos)
  const step2Form = useFormValidation({
    schema: registerStep2Schema,
    initialValues: {
      email: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  });

  /**
   * Navega entre pasos limpiando errores del paso que se abandona.
   */
  const goToStep = useCallback((newStep: 0 | 1) => {
    setFormError(null);
    
    if (newStep === 0) {
      // Volviendo al paso 1, limpiar errores del paso 2
      step2Form.resetErrors();
      const newTouched = new Set(step2Form.touched);
      ["email", "password", "confirmPassword", "terms"].forEach((field) => newTouched.delete(field));
      step2Form.setErrors({});
    } else {
      // Avanzando al paso 2, limpiar errores del paso 1
      step1Form.resetErrors();
      const newTouched = new Set(step1Form.touched);
      ["firstName", "lastName"].forEach((field) => newTouched.delete(field));
      step1Form.setErrors({});
    }
    
    setStep(newStep);
  }, [step1Form, step2Form]);

  /**
   * Valida el paso 1 y avanza al paso 2 si es válido.
   */
  const handleNext = useCallback(() => {
    // Validar solo los campos del paso 1
    const isValid = step1Form.validate(["firstName", "lastName"]);
    
    if (isValid) {
      // Limpiar errores antes de avanzar
      step1Form.resetErrors();
      goToStep(1);
    }
  }, [step1Form, goToStep]);

  /**
   * Maneja errores del servidor y los mapea a campos del formulario.
   */
  const handleServerError = useCallback((err: unknown) => {
    const errorMessage = getErrorMessage(err, authLabels.emailExists);
    
    if (err instanceof ApiError) {
      if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
        step2Form.setServerErrors(err.fieldErrors);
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
  }, [step2Form, toast]);

  /**
   * Prepara los datos del formulario para el registro.
   */
  const prepareRegistrationData = useCallback(() => {
    const firstName = (step1Form.values.firstName as string)?.trim() || "";
    const lastName = (step1Form.values.lastName as string)?.trim() || "";
    const fullName = `${firstName} ${lastName}`.trim();
    const email = (step2Form.values.email as string) || "";
    const password = (step2Form.values.password as string) || "";

    return {
      email,
      password,
      name: fullName,
      profile_type: profileType,
    };
  }, [step1Form, step2Form, profileType]);

  /**
   * Maneja el submit del paso 2 (registro final).
   */
  const handleStep2Submit = useCallback(async () => {
    const isValid = step2Form.validate();
    if (!isValid) {
      return;
    }

    const registrationData = prepareRegistrationData();

    try {
      setIsLoading(true);
      await register(registrationData);
      toast.success("Cuenta creada exitosamente. Bienvenido a Agentemia");
      router.push("/");
    } catch (err) {
      handleServerError(err);
    } finally {
      setIsLoading(false);
    }
  }, [step2Form, prepareRegistrationData, router, handleServerError, toast]);

  /**
   * Maneja el submit del formulario completo.
   */
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (step === 0) {
      handleNext();
      return;
    }

    await handleStep2Submit();
  }, [step, handleNext, handleStep2Submit]);

  const labels = authLabels;
  const getPrimaryButtonLabel = () => {
    if (isLoading) return labels.loading;
    if (step === 0) return labels.next;
    return labels.registerButton;
  };

  // Obtener valores con tipos seguros
  const firstName = (step1Form.values.firstName as string) || "";
  const lastName = (step1Form.values.lastName as string) || "";
  const email = (step2Form.values.email as string) || "";
  const password = (step2Form.values.password as string) || "";
  const confirmPassword = (step2Form.values.confirmPassword as string) || "";
  const acceptTerms = (step2Form.values.terms as boolean) || false;

  // Determinar si mostrar errores (solo en el paso actual y si el campo fue tocado)
  const shouldShowError = (field: string, currentStep: number) => {
    const form = currentStep === 0 ? step1Form : step2Form;
    return form.touched.has(field) && form.errors[field];
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Left Column: Branding Panel - Oculto en móviles */}
      <AGBrandingPanel />

      {/* Right Column: Registration Form */}
      <div className="w-full lg:w-[45%] flex flex-col justify-center items-center p-8 md:p-14 relative overflow-y-auto bg-background-light dark:bg-background-dark">
        <div className="w-full max-w-[560px]">
          {/* Mobile Logo */}
          <div className="flex lg:hidden items-center gap-2 mb-8 justify-center">
            <div className="flex items-center justify-center size-8 rounded-lg bg-primary text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="text-slate-900 dark:text-white tracking-tight text-xl font-bold">
              {labels.appNameRegister}
            </span>
          </div>

          {/* Card Container */}
          <AGAuthCard
            title={labels.registerTitle}
            subtitle={labels.registerSubtitle}
            error={formError}
            footerText={labels.hasAccount}
            footerLinkText={labels.signIn}
            footerLinkHref="/login"
            buttons={
              <div className="flex gap-3">
                {step === 1 && (
                  <button
                    type="button"
                    onClick={() => goToStep(0)}
                    className="w-full flex justify-center py-3 px-4 border border-border-dark/40 rounded-lg text-sm font-medium text-text-secondary hover:bg-slate-100 dark:hover:bg-surface-dark/60 transition-all"
                    disabled={isLoading}
                  >
                    {labels.back}
                  </button>
                )}
                <button
                  type={step === 0 ? "button" : "submit"}
                  form={step === 1 ? "register-form" : undefined}
                  onClick={step === 0 ? handleNext : undefined}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
                  {getPrimaryButtonLabel()}
                </button>
              </div>
            }
          >
            <form id="register-form" className="space-y-5" onSubmit={handleSubmit} noValidate>
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-text-secondary/80">
                <span className={`font-semibold ${step === 0 ? "text-primary" : ""}`}>
                  Paso 1
                </span>
                <span className={`font-semibold ${step === 1 ? "text-primary" : ""}`}>
                  Paso 2
                </span>
              </div>

              {step === 0 && (
                <div className="space-y-5">
                  {/* Names Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <AGFormField
                      label={labels.firstNameLabel}
                      icon={User}
                      type="text"
                      name="first_name"
                      id="first_name"
                      placeholder={labels.firstNamePlaceholder}
                      value={firstName}
                      onChange={step1Form.handleChange("firstName")}
                      onBlur={step1Form.handleBlur("firstName")}
                      error={shouldShowError("firstName", 0) ? step1Form.errors.firstName : undefined}
                    />

                    <AGFormField
                      label={labels.lastNameLabel}
                      icon={User}
                      type="text"
                      name="last_name"
                      id="last_name"
                      placeholder={labels.lastNamePlaceholder}
                      value={lastName}
                      onChange={step1Form.handleChange("lastName")}
                      onBlur={step1Form.handleBlur("lastName")}
                      error={shouldShowError("lastName", 0) ? step1Form.errors.lastName : undefined}
                    />
                  </div>

                  {/* Role Selection */}
                  <AGRoleSelector
                    value={profileType}
                    onChange={setProfileType}
                    name="role"
                    helpText={labels.profileTypeHelp}
                  />
                </div>
              )}

              {step === 1 && (
                <div className="space-y-5">
                  {/* Email */}
                  <AGFormField
                    label={labels.emailLabel}
                    icon={Mail}
                    type="email"
                    name="email"
                    id="email"
                    placeholder={labels.emailPlaceholder}
                    value={email}
                    onChange={step2Form.handleChange("email")}
                    onBlur={step2Form.handleBlur("email")}
                    error={shouldShowError("email", 1) ? step2Form.errors.email : undefined}
                  />

                  {/* Password Fields Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <AGPasswordField
                      label={labels.passwordLabel}
                      name="password"
                      id="password"
                      placeholder={labels.passwordPlaceholder}
                      value={password}
                      onChange={step2Form.handleChange("password")}
                      onBlur={step2Form.handleBlur("password")}
                      error={shouldShowError("password", 1) ? step2Form.errors.password : undefined}
                    />
                    <AGPasswordField
                      label={labels.confirmPasswordLabel}
                      name="confirm_password"
                      id="confirm_password"
                      placeholder={labels.passwordPlaceholder}
                      value={confirmPassword}
                      onChange={step2Form.handleChange("confirmPassword")}
                      onBlur={step2Form.handleBlur("confirmPassword")}
                      error={shouldShowError("confirmPassword", 1) ? step2Form.errors.confirmPassword : undefined}
                    />
                  </div>

                  {/* Terms Checkbox */}
                  <div>
                    <AGCheckbox
                      id="terms"
                      name="terms"
                      checked={acceptTerms}
                      onChange={step2Form.handleChange("terms")}
                      onBlur={step2Form.handleBlur("terms")}
                      label={
                        <>
                          {labels.acceptTerms}{" "}
                          <Link
                            href="/terms"
                            className="font-medium text-primary hover:text-primary-hover underline decoration-transparent hover:decoration-current transition-all"
                          >
                            {labels.termsAndConditions}
                          </Link>{" "}
                          {labels.and}{" "}
                          <Link
                            href="/privacy"
                            className="font-medium text-primary hover:text-primary-hover underline decoration-transparent hover:decoration-current transition-all"
                          >
                            {labels.privacyPolicy}
                          </Link>.
                        </>
                      }
                    />
                    {shouldShowError("terms", 1) && step2Form.errors.terms && (
                      <span className="block text-xs text-red-500 dark:text-red-400 mt-2 ml-8">
                        {step2Form.errors.terms}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </form>
          </AGAuthCard>
        </div>
      </div>
    </div>
  );
}
