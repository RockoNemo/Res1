import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { clsx } from '@/lib/clsx';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: ReactNode;
}

const variants: Record<string, string> = {
  primary: 'bg-gradient-to-b from-gold-400 to-gold-600 text-ink-950 hover:brightness-110 shadow-md shadow-gold-900/30 font-semibold',
  secondary: 'bg-ink-700 text-parchment-100 hover:bg-ink-600 border border-ink-500',
  ghost: 'bg-transparent text-parchment-200 hover:bg-ink-700/60',
  danger: 'bg-blood-500 text-parchment-100 hover:bg-blood-400',
};

const sizes: Record<string, string> = {
  sm: 'text-sm px-2.5 py-1.5 gap-1.5',
  md: 'text-sm px-3.5 py-2 gap-2',
  lg: 'text-base px-5 py-2.5 gap-2',
};

export function Button({ variant = 'secondary', size = 'md', icon, className, children, ...props }: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center rounded-md transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.97]',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}

export function IconButton({ variant = 'ghost', className, children, ...props }: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center rounded-md p-2 transition-all duration-150 disabled:opacity-40 active:scale-[0.93]',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
