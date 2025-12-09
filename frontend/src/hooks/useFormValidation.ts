/**
 * Hook personalizado para manejo de formularios con validación usando Zod.
 * Soporta validación en tiempo real, manejo de errores del servidor y formularios multi-paso.
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */
import { useState, useCallback, useRef } from "react";
import { z } from "zod";

/**
 * Configuración del hook de validación.
 */
export interface UseFormValidationConfig<T extends z.ZodTypeAny> {
  schema: T;
  initialValues?: Partial<z.infer<T>>;
  onSubmit?: (values: z.infer<T>) => Promise<void> | void;
  onError?: (errors: Record<string, string>) => void;
}

/**
 * Retorno del hook de validación.
 */
export interface UseFormValidationReturn<T extends z.ZodTypeAny> {
  values: Partial<z.infer<T>>;
  errors: Record<string, string>;
  touched: Set<string>;
  isSubmitting: boolean;
  setValue: (field: string, value: unknown) => void;
  setValues: (values: Partial<z.infer<T>>) => void;
  setError: (field: string, error: string | undefined) => void;
  setErrors: (errors: Record<string, string>) => void;
  setServerErrors: (errors: Record<string, string>) => void;
  handleChange: (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  handleBlur: (field: string) => () => void;
  handleSubmit: (e?: React.FormEvent) => Promise<boolean>;
  validate: (fields?: string[]) => boolean;
  validateField: (field: string, value: unknown) => string | undefined;
  reset: () => void;
  resetErrors: () => void;
  markAllAsTouched: () => void;
}

/**
 * Hook para manejo de formularios con validación usando Zod.
 * 
 * @param config - Configuración del hook
 * @returns Objeto con valores, errores, handlers y funciones de validación
 */
export function useFormValidation<T extends z.ZodTypeAny>(
  config: UseFormValidationConfig<T>
): UseFormValidationReturn<T> {
  const { schema, initialValues = {}, onSubmit, onError } = config;
  
  const [values, setValuesState] = useState<Partial<z.infer<T>>>(initialValues);
  const [errors, setErrorsState] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Ref para mantener el schema actualizado
  const schemaRef = useRef(schema);
  schemaRef.current = schema;

  /**
   * Valida un campo individual.
   */
  const validateField = useCallback((field: string, value: unknown): string | undefined => {
    try {
      // Crear un objeto parcial con solo el campo a validar
      const partialData = { ...values, [field]: value };
      
      // Intentar validar el campo usando el schema parcial
      // Para campos individuales, validamos contra el schema completo pero solo nos interesa el error de este campo
      const result = schemaRef.current.safeParse(partialData);
      
      if (!result.success) {
        const fieldError = result.error.errors.find((err) => err.path.includes(field));
        return fieldError?.message;
      }
      
      return undefined;
    } catch {
      return undefined;
    }
  }, [values]);

  /**
   * Valida todos los campos o campos específicos.
   */
  const validate = useCallback((fields?: string[]): boolean => {
    try {
      const result = schemaRef.current.safeParse(values);
      
      if (!result.success) {
        const newErrors: Record<string, string> = {};
        
        result.error.errors.forEach((error) => {
          const fieldPath = error.path.join(".");
          
          // Si se especificaron campos, solo validar esos
          if (fields && fields.length > 0) {
            if (fields.includes(fieldPath) || fields.some(f => fieldPath.startsWith(f))) {
              newErrors[fieldPath] = error.message;
            }
          } else {
            newErrors[fieldPath] = error.message;
          }
        });
        
        setErrorsState(newErrors);
        
        if (onError) {
          onError(newErrors);
        }
        
        return false;
      }
      
      // Limpiar errores si la validación es exitosa
      if (Object.keys(errors).length > 0) {
        setErrorsState({});
      }
      
      return true;
    } catch {
      return false;
    }
  }, [values, errors, onError]);

  /**
   * Establece el valor de un campo.
   */
  const setValue = useCallback((field: string, value: unknown) => {
    setValuesState((prev) => ({ ...prev, [field]: value }));
    
    // Si el campo fue tocado, validar en tiempo real
    if (touched.has(field)) {
      const error = validateField(field, value);
      setErrorsState((prev) => {
        if (error) {
          return { ...prev, [field]: error };
        } else {
          const newErrors = { ...prev };
          delete newErrors[field];
          return newErrors;
        }
      });
    }
  }, [touched, validateField]);

  /**
   * Establece múltiples valores.
   */
  const setValues = useCallback((newValues: Partial<z.infer<T>>) => {
    setValuesState((prev) => ({ ...prev, ...newValues }));
  }, []);

  /**
   * Establece un error específico.
   */
  const setError = useCallback((field: string, error: string | undefined) => {
    setErrorsState((prev) => {
      if (error) {
        return { ...prev, [field]: error };
      } else {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      }
    });
  }, []);

  /**
   * Establece múltiples errores (útil para errores del servidor).
   */
  const setErrors = useCallback((newErrors: Record<string, string>) => {
    setErrorsState(newErrors);
  }, []);

  /**
   * Establece errores del servidor y marca los campos como tocados.
   */
  const setServerErrors = useCallback((serverErrors: Record<string, string>) => {
    setErrorsState(serverErrors);
    // Marcar todos los campos con errores como tocados
    setTouched((prev) => {
      const newTouched = new Set(prev);
      Object.keys(serverErrors).forEach((field) => newTouched.add(field));
      return newTouched;
    });
  }, []);

  /**
   * Handler para cambios en campos.
   */
  const handleChange = useCallback((field: string) => {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = e.target.type === "checkbox" 
        ? (e.target as HTMLInputElement).checked 
        : e.target.value;
      
      setValue(field, value);
    };
  }, [setValue]);

  /**
   * Handler para blur en campos (marca como tocado y valida).
   */
  const handleBlur = useCallback((field: string) => {
    return () => {
      setTouched((prev) => new Set(prev).add(field));
      
      const value = values[field as keyof typeof values];
      const error = validateField(field, value);
      
      if (error) {
        setError(field, error);
      } else {
        setError(field, undefined);
      }
    };
  }, [values, validateField, setError]);

  /**
   * Maneja el submit del formulario.
   */
  const handleSubmit = useCallback(async (e?: React.FormEvent): Promise<boolean> => {
    if (e) {
      e.preventDefault();
    }
    
    // Marcar todos los campos como tocados
    const allFields = Object.keys(values);
    setTouched((prev) => {
      const newTouched = new Set(prev);
      allFields.forEach((field) => newTouched.add(field));
      return newTouched;
    });
    
    // Validar todos los campos
    if (!validate()) {
      return false;
    }
    
    // Si hay un handler de submit, ejecutarlo
    if (onSubmit) {
      setIsSubmitting(true);
      try {
        await onSubmit(values as z.infer<T>);
        return true;
      } catch (error) {
        // El manejo de errores del servidor se hace en el componente que llama al hook
        // eslint-disable-next-line sonarqube/no-empty-catch-block
        return false;
      } finally {
        setIsSubmitting(false);
      }
    }
    
    return true;
  }, [values, validate, onSubmit]);

  /**
   * Resetea el formulario a sus valores iniciales.
   */
  const reset = useCallback(() => {
    setValuesState(initialValues);
    setErrorsState({});
    setTouched(new Set());
    setIsSubmitting(false);
  }, [initialValues]);

  /**
   * Resetea solo los errores.
   */
  const resetErrors = useCallback(() => {
    setErrorsState({});
  }, []);

  /**
   * Marca todos los campos como tocados.
   */
  const markAllAsTouched = useCallback(() => {
    setTouched((prev) => {
      const newTouched = new Set(prev);
      Object.keys(values).forEach((field) => newTouched.add(field));
      return newTouched;
    });
  }, [values]);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    setValue,
    setValues,
    setError,
    setErrors,
    setServerErrors,
    handleChange,
    handleBlur,
    handleSubmit,
    validate,
    validateField,
    reset,
    resetErrors,
    markAllAsTouched,
  };
}

