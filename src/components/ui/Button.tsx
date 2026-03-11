'use client';

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children' | 'className'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  children: ReactNode;
  className?: string;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: [
    'bg-gradient-to-r from-[#D4A532] to-[#E8C547]',
    'text-[#0A0A0A] font-semibold',
    'shadow-[0_0_20px_rgba(212,165,50,0.3)]',
    'hover:shadow-[0_0_30px_rgba(212,165,50,0.5)]',
    'relative overflow-hidden',
  ].join(' '),
  secondary: [
    'bg-transparent',
    'border border-[#D4A532] text-[#D4A532]',
    'hover:bg-[#D4A532]/10',
  ].join(' '),
  ghost: [
    'bg-transparent',
    'text-[#A0A0A0] hover:text-white',
    'hover:bg-white/5',
  ].join(' '),
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm gap-1.5 rounded-lg',
  md: 'h-10 px-5 text-sm gap-2 rounded-lg',
  lg: 'h-12 px-7 text-base gap-2.5 rounded-lg',
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      icon,
      iconPosition = 'left',
      children,
      className,
      disabled,
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;

    return (
      <motion.button
        ref={ref}
        whileHover={isDisabled ? undefined : { scale: 1.03 }}
        whileTap={isDisabled ? undefined : { scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        disabled={isDisabled}
        className={cn(
          'inline-flex items-center justify-center font-[family-name:var(--font-body)]',
          'transition-all duration-300 ease-out',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A532]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]',
          'disabled:opacity-50 disabled:pointer-events-none',
          variantStyles[variant],
          sizeStyles[size],
          className,
        )}
        {...props}
      >
        {/* Shimmer effect for primary variant */}
        {variant === 'primary' && !isDisabled && (
          <span
            className={cn(
              'absolute inset-0 -translate-x-full',
              'bg-gradient-to-r from-transparent via-white/25 to-transparent',
              'group-hover:translate-x-full',
              'transition-transform duration-700 ease-in-out',
              'pointer-events-none',
            )}
            aria-hidden
            style={{
              animation: 'shimmer 2.5s ease-in-out infinite',
            }}
          />
        )}

        {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" />}
        {!loading && icon && iconPosition === 'left' && (
          <span className="shrink-0">{icon}</span>
        )}
        <span className="truncate">{children}</span>
        {!loading && icon && iconPosition === 'right' && (
          <span className="shrink-0">{icon}</span>
        )}
      </motion.button>
    );
  },
);

Button.displayName = 'Button';

export { Button, type ButtonProps, type ButtonVariant, type ButtonSize };
