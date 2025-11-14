import React from 'react';
import { Loader2 } from 'lucide-react';

interface CustomButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'md' | 'lg';
  type?: 'button' | 'submit';
  className?: string;
}

export function CustomButton({
  children,
  onClick,
  loading = false,
  disabled = false,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = ''
}: CustomButtonProps) {
  const baseStyles = 'rounded-xl transition-all duration-200 flex items-center justify-center gap-2 outline-none';
  
  const sizeStyles = {
    md: 'px-6 py-3',
    lg: 'px-8 py-4'
  };

  const variantStyles = {
    primary: 'bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/20',
    secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed',
    outline: 'border-2 border-border bg-transparent hover:bg-accent active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
    >
      {loading && <Loader2 className="w-5 h-5 animate-spin" />}
      {children}
    </button>
  );
}
