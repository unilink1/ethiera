'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/Button';
import { fadeIn, staggerContainer } from '@/lib/animations/variants';

interface TimeSlotPickerProps {
  slots: string[];
  selectedSlot?: string | null;
  onSelectSlot?: (slot: string) => void;
  onBook?: () => void;
  loading?: boolean;
  className?: string;
}

export function TimeSlotPicker({
  slots,
  selectedSlot,
  onSelectSlot,
  onBook,
  loading = false,
  className,
}: TimeSlotPickerProps) {
  return (
    <div className={cn('space-y-5', className)}>
      {/* Slots grid */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-3 gap-2"
      >
        {slots.map((slot) => {
          const isSelected = selectedSlot === slot;

          return (
            <motion.button
              key={slot}
              type="button"
              variants={fadeIn}
              onClick={() => onSelectSlot?.(slot)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={cn(
                'px-3 py-2.5 rounded-lg text-sm font-medium font-[family-name:var(--font-body)]',
                'border transition-all duration-200',
                isSelected
                  ? 'bg-[#D4A532]/15 border-[#D4A532] text-[#D4A532] shadow-[0_0_10px_rgba(212,165,50,0.2)]'
                  : 'bg-white/5 border-[#2A2A2A] text-[#A0A0A0] hover:border-[#D4A532]/40 hover:text-white',
              )}
            >
              {slot}
            </motion.button>
          );
        })}
      </motion.div>

      {slots.length === 0 && (
        <p className="text-center text-sm text-[#555555] font-[family-name:var(--font-body)] py-6">
          Aucun creneau disponible pour cette date
        </p>
      )}

      {/* Book button */}
      {slots.length > 0 && (
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          disabled={!selectedSlot}
          loading={loading}
          onClick={onBook}
        >
          Reserver une session
        </Button>
      )}
    </div>
  );
}
