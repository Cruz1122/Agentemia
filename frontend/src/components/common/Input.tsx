interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export function Input({ className = "", ...props }: InputProps) {
  return (
    <input
      className={`rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-50 ${className}`}
      {...props}
    />
  );
}

