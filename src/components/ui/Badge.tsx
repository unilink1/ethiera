import { type ReactNode, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

type BadgeVariant = 'premium' | 'free' | 'new' | 'debutant' | 'intermediaire' | 'avance' | 'expert';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  premium: [
    'bg-gradient-to-r from-[#D4A532]/20 to-[#E8C547]/20',
    'text-[#E8C547] border-[#D4A532]/40',
    'shadow-[0_0_10px_rgba(212,165,50,0.15)]',
  ].join(' '),
  free: [
    'bg-emerald-500/15',
    'text-emerald-400 border-emerald-500/30',
  ].join(' '),
  new: [
    'bg-blue-500/15',
    'text-blue-400 border-blue-500/30',
  ].join(' '),
  debutant: [
    'bg-slate-500/15',
    'text-slate-300 border-slate-500/30',
  ].join(' '),
  intermediaire: [
    'bg-cyan-500/15',
    'text-cyan-400 border-cyan-500/30',
  ].join(' '),
  avance: [
    'bg-purple-500/15',
    'text-purple-400 border-purple-500/30',
  ].join(' '),
  expert: [
    'bg-gradient-to-r from-[#D4A532]/25 to-amber-500/25',
    'text-[#E8C547] border-[#D4A532]/50',
    'shadow-[0_0_12px_rgba(212,165,50,0.2)]',
  ].join(' '),
};

const dotColors: Record<BadgeVariant, string> = {
  premium: 'bg-[#D4A532]',
  free: 'bg-emerald-400',
  new: 'bg-blue-400',
  debutant: 'bg-slate-400',
  intermediaire: 'bg-cyan-400',
  avance: 'bg-purple-400',
  expert: 'bg-[#E8C547]',
};

const levelLabels: Partial<Record<BadgeVariant, string>> = {
  debutant: 'Debutant',
  intermediaire: 'Intermediaire',
  avance: 'Avance',
  expert: 'Expert',
};

function Badge({ variant = 'premium', children, className, dot = false, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5',
        'px-2.5 py-0.5 rounded-full',
        'text-xs font-medium border',
        'font-[family-name:var(--font-body)]',
        variantStyles[variant],
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn('w-1.5 h-1.5 rounded-full shrink-0', dotColors[variant])}
          aria-hidden
        />
      )}
      {children}
    </span>
  );
}

/** Shortcut for rendering a level badge with its default label. */
function LevelBadge({
  level,
  className,
  ...props
}: {
  level: 'debutant' | 'intermediaire' | 'avance' | 'expert';
  className?: string;
} & Omit<BadgeProps, 'variant' | 'children'>) {
  return (
    <Badge variant={level} dot className={className} {...props}>
      {levelLabels[level]}
    </Badge>
  );
}

export { Badge, LevelBadge, type BadgeProps, type BadgeVariant };
