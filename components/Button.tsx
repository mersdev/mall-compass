
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  fullWidth = false,
  className = '',
  ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center rounded md:rounded-lg font-medium transition-all duration-300 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-lux-silver disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98] tracking-wide";
  
  const variants = {
    // High contrast white on black
    primary: "bg-white text-black hover:bg-gray-200 shadow-[0_0_15px_rgba(255,255,255,0.1)] border border-transparent",
    // Electric Cyan accent
    secondary: "bg-lux-accent text-black hover:bg-lux-accentHover shadow-[0_0_15px_rgba(0,210,211,0.3)] border border-transparent",
    // Glass outline
    outline: "border border-white/20 bg-white/5 hover:bg-white/10 text-white backdrop-blur-sm",
    // Subtle ghost
    ghost: "bg-transparent hover:bg-white/5 text-lux-muted hover:text-white",
    // Red/Destructive
    destructive: "bg-red-900/30 border border-red-900/50 text-red-400 hover:bg-red-900/50 hover:text-red-200 backdrop-blur-sm"
  };

  const sizes = {
    sm: "h-8 px-3 text-xs uppercase tracking-wider",
    md: "h-11 px-6 text-sm",
    lg: "h-14 px-8 text-base",
  };

  const width = fullWidth ? "w-full" : "";

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${width} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};