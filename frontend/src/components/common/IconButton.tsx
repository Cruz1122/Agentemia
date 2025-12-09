"use client";

import { LucideIcon } from "lucide-react";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  iconSize?: number;
  variant?: "default" | "primary" | "ghost";
  showBadge?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      icon: Icon,
      iconSize = 20,
      variant = "default",
      showBadge = false,
      className = "",
      children,
      ...props
    },
    ref
  ) => {
    const variantClasses = {
      default: "text-text-secondary hover:bg-surface-dark hover:text-white",
      primary: "bg-primary hover:bg-primary/90 text-white",
      ghost: "text-text-secondary hover:bg-surface-dark/50 hover:text-white",
    };

    return (
      <button
        ref={ref}
        className={`relative flex items-center justify-center rounded-lg size-10 transition-colors ${variantClasses[variant]} ${className}`}
        {...props}
      >
        <Icon size={iconSize} />
        {showBadge && (
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500"></span>
        )}
        {children}
      </button>
    );
  }
);

IconButton.displayName = "IconButton";


