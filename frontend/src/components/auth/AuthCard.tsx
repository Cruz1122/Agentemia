/**
 * Card contenedor para formularios de autenticación.
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */
import Link from "next/link";

interface AGAuthCardProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footerText?: string;
  footerLinkText?: string;
  footerLinkHref?: string;
  error?: string | null;
}

export function AGAuthCard({
  title,
  subtitle,
  children,
  footerText,
  footerLinkText,
  footerLinkHref,
  error,
}: AGAuthCardProps) {
  return (
    <div className="w-full max-w-[440px] flex flex-col gap-8 rounded-2xl bg-white dark:bg-surface-dark p-8 md:p-10 shadow-xl dark:shadow-none border dark:border-border-dark">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h2 className="text-slate-900 dark:text-white text-[32px] font-bold leading-tight">
          {title}
        </h2>
        <p className="text-slate-500 dark:text-text-secondary text-sm font-normal">
          {subtitle}
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Form Content */}
      {children}

      {/* Footer */}
      {footerText && footerLinkText && footerLinkHref && (
        <div className="flex items-center justify-center gap-2 text-sm pt-2 border-t border-slate-100 dark:border-border-dark/50">
          <span className="text-text-secondary">{footerText}</span>
          <Link
            href={footerLinkHref}
            className="font-bold text-primary hover:text-primary/80 transition-colors"
          >
            {footerLinkText}
          </Link>
        </div>
      )}
    </div>
  );
}

