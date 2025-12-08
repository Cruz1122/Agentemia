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
  buttons?: React.ReactNode;
}

export function AGAuthCard({
  title,
  subtitle,
  children,
  footerText,
  footerLinkText,
  footerLinkHref,
  error,
  buttons,
}: Readonly<AGAuthCardProps>) {
  return (
    <div className="w-full max-w-[520px] min-h-[600px] max-h-[calc(100vh-4rem)] flex flex-col rounded-2xl bg-white dark:bg-surface-dark shadow-xl dark:shadow-none border dark:border-border-dark overflow-hidden">
      {/* Header - Sticky Top */}
      <div className="sticky top-0 z-10 bg-white dark:bg-surface-dark px-8 md:px-10 pt-8 md:pt-10 pb-4">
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
          <div className="mt-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        )}
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-8 md:px-10 py-6">
        <div className="flex flex-col gap-8">
          {children}
        </div>
      </div>

      {/* Buttons - Sticky above footer */}
      {buttons && (
        <div className="sticky bottom-[56px] z-10 bg-white dark:bg-surface-dark px-8 md:px-10 pt-4 pb-2">
          {buttons}
        </div>
      )}

      {/* Footer - Sticky Bottom */}
      {footerText && footerLinkText && footerLinkHref && (
        <div className="sticky bottom-0 z-10 bg-white dark:bg-surface-dark px-8 md:px-10 py-4">
          <div className="flex items-center justify-center gap-2 text-sm">
            <span className="text-text-secondary">{footerText}</span>
            <Link
              href={footerLinkHref}
              className="font-bold text-primary hover:text-primary/80 transition-colors"
            >
              {footerLinkText}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
