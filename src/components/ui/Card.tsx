'use client';

import { forwardRef, type ReactNode, type HTMLAttributes } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils/cn';

interface CardProps extends Omit<HTMLMotionProps<'div'>, 'children' | 'className'> {
  children: ReactNode;
  className?: string;
  hoverable?: boolean;
  glowing?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingStyles = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ children, className, hoverable = true, glowing = false, padding = 'md', ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        whileHover={
          hoverable
            ? {
                scale: 1.02,
                borderColor: 'rgba(212, 165, 50, 0.5)',
              }
            : undefined
        }
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className={cn(
          'bg-[#111111] border border-[#2A2A2A] rounded-xl',
          'transition-shadow duration-300 ease-out',
          hoverable && 'cursor-pointer hover:shadow-[0_0_25px_rgba(212,165,50,0.15)]',
          glowing && 'shadow-[0_0_20px_rgba(212,165,50,0.2)] border-[#D4A532]/40',
          paddingStyles[padding],
          className,
        )}
        {...props}
      >
        {children}
      </motion.div>
    );
  },
);

Card.displayName = 'Card';

interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

function CardHeader({ children, className, ...props }: CardHeaderProps) {
  return (
    <div className={cn('mb-4', className)} {...props}>
      {children}
    </div>
  );
}

interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  children: ReactNode;
  className?: string;
  as?: 'h2' | 'h3' | 'h4';
}

function CardTitle({ children, className, as: Tag = 'h3', ...props }: CardTitleProps) {
  return (
    <Tag
      className={cn(
        'text-white font-semibold font-[family-name:var(--font-display)] text-lg',
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

interface CardDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
  className?: string;
}

function CardDescription({ children, className, ...props }: CardDescriptionProps) {
  return (
    <p className={cn('text-[#A0A0A0] text-sm font-[family-name:var(--font-body)]', className)} {...props}>
      {children}
    </p>
  );
}

interface CardContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

function CardContent({ children, className, ...props }: CardContentProps) {
  return (
    <div className={cn(className)} {...props}>
      {children}
    </div>
  );
}

interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

function CardFooter({ children, className, ...props }: CardFooterProps) {
  return (
    <div
      className={cn('mt-4 pt-4 border-t border-[#2A2A2A] flex items-center', className)}
      {...props}
    >
      {children}
    </div>
  );
}

export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  type CardProps,
};
