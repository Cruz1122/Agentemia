interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
}

export function Button({ 
  children, 
  variant = "primary", 
  className = "",
  ...props 
}: ButtonProps) {
  const baseClasses = variant === "primary" ? "btn-primary" : "";
  return (
    <button className={`${baseClasses} ${className}`} {...props}>
      {children}
    </button>
  );
}

