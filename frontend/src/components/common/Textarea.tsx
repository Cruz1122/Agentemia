"use client";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string | null;
}

export function Textarea({
  label,
  error,
  className = "",
  disabled,
  ...props
}: Readonly<TextareaProps>) {
  const baseClasses = `
    w-full rounded-lg border
    border-slate-200 dark:border-border-dark
    bg-slate-50 dark:bg-surface-dark
    px-4 py-3
    text-slate-900 dark:text-white
    placeholder:text-slate-400 dark:placeholder:text-text-secondary
    focus:border-primary focus:ring-1 focus:ring-primary
    dark:focus:border-white dark:focus:ring-white
    transition-colors
    resize-none
    ${error ? "border-red-500 dark:border-red-500" : ""}
    ${disabled ? "cursor-not-allowed opacity-60" : ""}
    ${className}
  `;

  const textarea = (
    <textarea className={baseClasses} disabled={disabled} {...props} />
  );

  if (label) {
    return (
      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium text-slate-900 dark:text-white">
          {label}
        </span>
        {textarea}
        {error && (
          <span className="text-xs text-red-500 dark:text-red-400">{error}</span>
        )}
      </label>
    );
  }

  return (
    <>
      {textarea}
      {error && (
        <span className="text-xs text-red-500 dark:text-red-400 mt-1 block">
          {error}
        </span>
      )}
    </>
  );
}


