'use client';

import { motion } from 'framer-motion';
import { Clock, User } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatDateTime, formatDuration } from '@/lib/utils/format';
import type { Masterclass } from '@/types/masterclass';
import type { Coach } from '@/types/coach';
import { fadeInUp } from '@/lib/animations/variants';

interface MasterclassCardProps {
  masterclass: Masterclass;
  coach?: Coach | null;
  onBook?: (masterclass: Masterclass) => void;
  className?: string;
}

export function MasterclassCard({
  masterclass,
  coach,
  onBook,
  className,
}: MasterclassCardProps) {
  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      whileHover={{
        scale: 1.02,
        borderColor: 'rgba(212, 165, 50, 0.5)',
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={cn(
        'flex flex-col rounded-xl bg-[#111111] border border-[#2A2A2A] overflow-hidden',
        'transition-shadow duration-300 hover:shadow-[0_0_25px_rgba(212,165,50,0.15)]',
        className,
      )}
    >
      {/* Image */}
      <div className="relative aspect-video bg-white/5">
        {masterclass.image_url ? (
          <img
            src={masterclass.image_url}
            alt={masterclass.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center">
            <span className="text-xs text-[#555555] font-[family-name:var(--font-body)]">
              Image
            </span>
          </div>
        )}

        {/* Duration badge */}
        {masterclass.duration_minutes && (
          <div className="absolute top-3 right-3">
            <Badge variant="premium">
              <Clock className="h-3 w-3 mr-1" />
              {formatDuration(masterclass.duration_minutes)}
            </Badge>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5">
        <h3 className="text-base font-semibold text-white font-[family-name:var(--font-display)] line-clamp-2">
          {masterclass.title}
        </h3>

        {/* Coach info */}
        {coach && (
          <div className="mt-3 flex items-center gap-2">
            <div className="h-7 w-7 rounded-full overflow-hidden bg-white/5 border border-[#2A2A2A] shrink-0">
              {coach.photo_url ? (
                <img
                  src={coach.photo_url}
                  alt={coach.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center">
                  <User className="h-3.5 w-3.5 text-[#555555]" />
                </div>
              )}
            </div>
            <span className="text-sm text-[#A0A0A0] font-[family-name:var(--font-body)]">
              {coach.name}
            </span>
          </div>
        )}

        {/* Date */}
        <p className="mt-3 text-sm text-[#A0A0A0] font-[family-name:var(--font-body)]">
          {formatDateTime(masterclass.scheduled_at)}
        </p>

        {/* CTA */}
        <div className="mt-auto pt-5">
          <Button
            variant="primary"
            size="md"
            className="w-full"
            onClick={() => onBook?.(masterclass)}
          >
            Reserver ma place
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
