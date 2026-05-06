// FILE: src/components/ui/Button.jsx
import React from 'react';
import { Loader2 } from 'lucide-react';

const variants = {
  primary:
    'bg-brand-primary text-white hover:bg-brand-primary/90 focus:ring-brand-primary',
  secondary:
    'bg-brand-secondary text-white hover:bg-brand-secondary/90 focus:ring-brand-secondary',
  ghost:
    'bg-transparent text-brand-secondary hover:bg-ui-background focus:ring-brand-primary',
  danger:
    'bg-state-error text-white hover:bg-state-error/90 focus:ring-state-error',
  outline:
    'bg-transparent text-brand-secondary border border-ui-border hover:bg-ui-background focus:ring-brand-primary',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2.5 text-base',
  lg: 'px-6 py-3 text-lg',
};

const Button = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  onClick,
  children,
  type = 'button',
  ariaLabel,
  className = '',
}) => {
  const isDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      aria-label={ariaLabel}
      className={`
        inline-flex items-center justify-center gap-2 font-semibold
        rounded-card transition-all duration-200
        focus:outline-none focus:ring-2 focus:ring-offset-2
        active:scale-95
        disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100
        ${variants[variant] || variants.primary}
        ${sizes[size] || sizes.md}
        ${className}
      `}
    >
      {isLoading ? (
        <Loader2 size={20} strokeWidth={1.5} className="animate-spin" />
      ) : (
        children
      )}
    </button>
  );
};

export default Button;
