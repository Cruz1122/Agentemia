"use client";

import { Search } from "lucide-react";
import { InputHTMLAttributes, forwardRef, useState, useEffect } from "react";

interface SearchBarProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  placeholder?: string;
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(
  ({ placeholder = "Buscar...", className = "", value, ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const [hasValue, setHasValue] = useState(false);

    useEffect(() => {
      setHasValue(!!value && String(value).length > 0);
    }, [value]);

    return (
      <div className={`relative flex-1 ${className}`}>
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <Search
            className={`text-text-secondary w-5 h-5 transition-all duration-300 ${
              isFocused || hasValue ? "text-primary scale-110" : ""
            }`}
          />
        </div>
        <input
          ref={ref}
          type="text"
          value={value}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="block w-full p-3 pl-10 text-sm text-white border border-border-dark rounded-lg bg-surface-dark focus:ring-primary focus:border-primary placeholder-text-secondary outline-none transition-all duration-300 hover:border-primary/50 focus:shadow-lg focus:shadow-primary/10"
          placeholder={placeholder}
          {...props}
        />
      </div>
    );
  }
);

SearchBar.displayName = "SearchBar";

