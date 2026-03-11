'use client';

import { motion } from 'framer-motion';
import { User } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/Button';
import type { Coach } from '@/types/coach';
import { fadeInUp } from '@/lib/animations/variants';

interface CoachCardProps {
  coach: Coach;
  onViewProfile?: (coach: Coach) => void;
  className?: string;
}

export function CoachCard({ coach, onViewProfile, className }: CoachCardProps) {
  const totalSlots = coach.available_slots.reduce(
    (sum, slot) => sum + slot.times.length,
    0,
  );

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
        'flex flex-col items-center rounded-xl bg-[#111111] border border-[#2A2A2A] p-6',
        'transition-shadow duration-300 hover:shadow-[0_0_25px_rgba(212,165,50,0.15)]',
        className,
      )}
    >
      {/* Photo */}
      <div className="h-24 w-24 rounded-full overflow-hidden bg-white/5 border-2 border-[#2A2A2A] mb-4 shrink-0">
        {coach.photo_url ? (
          <img
            src={coach.photo_url}
            alt={coach.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center">
            <User className="h-10 w-10 text-[#555555]" />
          </div>
        )}
      </div>

      {/* Name */}
      <h3 className="text-lg font-semibold text-[#D4A532] font-[family-name:var(--font-display)] text-center">
        {coach.name}
      </h3>

      {/* Specialty */}
      {coach.specialty && (
        <p className="mt-1 text-sm text-[#A0A0A0] font-[family-name:var(--font-body)] text-center">
          {coach.specialty}
        </p>
      )}

      {/* Bio excerpt */}
      {coach.bio && (
        <p className="mt-3 text-sm text-[#A0A0A0] font-[family-name:var(--font-body)] text-center line-clamp-3">
          {coach.bio}
        </p>
      )}

      {/* Available slots */}
      <div className="mt-4 flex items-center gap-1.5">
        <span
          className={cn(
            'h-2 w-2 rounded-full',
            totalSlots > 0 ? 'bg-emerald-400' : 'bg-red-400',
          )}
        />
        <span className="text-xs text-[#A0A0A0] font-[family-name:var(--font-body)]">
          {totalSlots > 0
            ? `${totalSlots} creneau${totalSlots > 1 ? 'x' : ''} disponible${totalSlots > 1 ? 's' : ''}`
            : 'Aucun creneau disponible'}
        </span>
      </div>

      {/* CTA */}
      <div className="mt-5 w-full">
        <Button
          variant="secondary"
          size="sm"
          className="w-full"
          onClick={() => onViewProfile?.(coach)}
        >
          Voir le profil
        </Button>
      </div>
    </motion.div>
  );
}
