import React from 'react';
import { Loader2 } from 'lucide-react';

const Button = ({
  children,
  type = 'button',
  variant = 'primary', // primary | secondary | outline | ghost | danger | accent
  size = 'md', // sm | md | lg
  loading = false,
  disabled = false,
  icon: Icon,
  iconPosition = 'left',
  className = '',
  onClick,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed rounded-xl select-none';

  const sizeStyles = {
    sm: 'px-3.5 py-1.5 text-xs gap-1.5',
    md: 'px-5 py-2.5 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-2.5 shadow-sm'
  };

  const variantStyles = {
    primary: 'bg-forest hover:bg-forest-hover text-white shadow-sm hover:shadow focus-visible:ring-forest active:scale-[0.98]',
    secondary: 'bg-cream-200 hover:bg-cream-300 text-charcoal-900 focus-visible:ring-forest active:scale-[0.98]',
    accent: 'bg-amber-400 hover:bg-amber-500 text-charcoal-900 font-semibold shadow-sm focus-visible:ring-amber-500 active:scale-[0.98]',
    outline: 'border border-charcoal-200 bg-white hover:bg-cream-100 text-charcoal-800 focus-visible:ring-forest active:scale-[0.98]',
    ghost: 'bg-transparent hover:bg-cream-200/70 text-charcoal-700 hover:text-charcoal-900 focus-visible:ring-forest',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white focus-visible:ring-rose-500 active:scale-[0.98]'
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      onClick={onClick}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Processing...</span>
        </>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon className="w-4 h-4 shrink-0" />}
          <span>{children}</span>
          {Icon && iconPosition === 'right' && <Icon className="w-4 h-4 shrink-0" />}
        </>
      )}
    </button>
  );
};

export default Button;
