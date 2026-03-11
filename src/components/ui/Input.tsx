'use client';

import { forwardRef, type InputHTMLAttributes, type ReactNode, useId } from 'react';
import { cn } from '@/lib/utils/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  className?: string;
  wrapperClassName?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      icon,
      iconPosition = 'left',
      className,
      wrapperClassName,
      id: externalId,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const id = externalId ?? generatedId;

    return (
      <div className={cn('flex flex-col gap-1.5', wrapperClassName)}>
        {label && (
          <label
            htmlFor={id}
            className="text-sm font-medium text-[#A0A0A0] font-[family-name:var(--font-body)]"
          >
            {label}
          </label>
        )}

        <div className="relative">
          {icon && iconPosition === 'left' && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0A0A0] pointer-events-none">
              {icon}
            </span>
          )}

          <input
            ref={ref}
            id={id}
            className={cn(
              'w-full h-10 px-4 rounded-lg',
              'bg-white/5 backdrop-blur-sm',
              'border border-[#2A2A2A]',
              'text-white placeholder:text-[#555555]',
              'font-[family-name:var(--font-body)] text-sm',
              'transition-all duration-200 ease-out',
              'focus:outline-none focus:border-[#D4A532] focus:ring-1 focus:ring-[#D4A532]/30',
              'focus:shadow-[0_0_15px_rgba(212,165,50,0.1)]',
              'hover:border-[#3A3A3A]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              error && 'border-red-500/70 focus:border-red-500 focus:ring-red-500/30',
              icon && iconPosition === 'left' && 'pl-10',
              icon && iconPosition === 'right' && 'pr-10',
              className,
            )}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={
              error ? `${id}-error` : hint ? `${id}-hint` : undefined
            }
            {...props}
          />

          {icon && iconPosition === 'right' && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A0A0A0] pointer-events-none">
              {icon}
            </span>
          )}
        </div>

        {error && (
          <p
            id={`${id}-error`}
            className="text-xs text-red-400 font-[family-name:var(--font-body)]"
            role="alert"
          >
            {error}
          </p>
        )}
        {!error && hint && (
          <p
            id={`${id}-hint`}
            className="text-xs text-[#666666] font-[family-name:var(--font-body)]"
          >
            {hint}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  className?: string;
  wrapperClassName?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className, wrapperClassName, id: externalId, ...props }, ref) => {
    const generatedId = useId();
    const id = externalId ?? generatedId;

    return (
      <div className={cn('flex flex-col gap-1.5', wrapperClassName)}>
        {label && (
          <label
            htmlFor={id}
            className="text-sm font-medium text-[#A0A0A0] font-[family-name:var(--font-body)]"
          >
            {label}
          </label>
        )}

        <textarea
          ref={ref}
          id={id}
          className={cn(
            'w-full min-h-[100px] px-4 py-3 rounded-lg',
            'bg-white/5 backdrop-blur-sm',
            'border border-[#2A2A2A]',
            'text-white placeholder:text-[#555555]',
            'font-[family-name:var(--font-body)] text-sm',
            'transition-all duration-200 ease-out',
            'focus:outline-none focus:border-[#D4A532] focus:ring-1 focus:ring-[#D4A532]/30',
            'focus:shadow-[0_0_15px_rgba(212,165,50,0.1)]',
            'hover:border-[#3A3A3A]',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'resize-y',
            error && 'border-red-500/70 focus:border-red-500 focus:ring-red-500/30',
            className,
          )}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={
            error ? `${id}-error` : hint ? `${id}-hint` : undefined
          }
          {...props}
        />

        {error && (
          <p
            id={`${id}-error`}
            className="text-xs text-red-400 font-[family-name:var(--font-body)]"
            role="alert"
          >
            {error}
          </p>
        )}
        {!error && hint && (
          <p
            id={`${id}-hint`}
            className="text-xs text-[#666666] font-[family-name:var(--font-body)]"
          >
            {hint}
          </p>
        )}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';

export { Input, Textarea, type InputProps, type TextareaProps };
