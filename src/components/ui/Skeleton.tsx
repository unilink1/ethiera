import { cn } from '@/lib/utils/cn';

interface SkeletonProps {
  className?: string;
}

/** Base skeleton block with animated pulse. */
function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-lg bg-[#1A1A1A]',
        className,
      )}
      aria-hidden
    />
  );
}

/** Single line of skeleton text. */
function SkeletonText({
  lines = 1,
  className,
  lineClassName,
}: {
  lines?: number;
  className?: string;
  lineClassName?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-2.5', className)} aria-hidden>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn(
            'h-3.5 rounded',
            i === lines - 1 && lines > 1 ? 'w-3/4' : 'w-full',
            lineClassName,
          )}
        />
      ))}
    </div>
  );
}

/** Skeleton placeholder shaped like a card. */
function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'bg-[#111111] border border-[#2A2A2A] rounded-xl p-6 space-y-4',
        className,
      )}
      aria-hidden
    >
      {/* Image area */}
      <Skeleton className="w-full h-40 rounded-lg" />
      {/* Title */}
      <Skeleton className="h-5 w-2/3" />
      {/* Description lines */}
      <div className="space-y-2">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-5/6" />
      </div>
      {/* Footer row */}
      <div className="flex items-center justify-between pt-2">
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
    </div>
  );
}

/** Skeleton for an image / thumbnail block. */
function SkeletonImage({
  className,
  aspectRatio = 'video',
}: {
  className?: string;
  aspectRatio?: 'square' | 'video' | 'wide';
}) {
  const ratioClass = {
    square: 'aspect-square',
    video: 'aspect-video',
    wide: 'aspect-[21/9]',
  };

  return (
    <Skeleton
      className={cn('w-full rounded-xl', ratioClass[aspectRatio], className)}
    />
  );
}

/** Skeleton for an avatar circle. */
function SkeletonAvatar({
  size = 'md',
  className,
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizeClass = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-14 w-14',
  };

  return (
    <Skeleton className={cn('rounded-full', sizeClass[size], className)} />
  );
}

export {
  Skeleton,
  SkeletonText,
  SkeletonCard,
  SkeletonImage,
  SkeletonAvatar,
};
