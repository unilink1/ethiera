'use client';

import { useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { fadeIn } from '@/lib/animations/variants';

interface BookingCalendarProps {
  availableDates?: string[];
  selectedDate?: string | null;
  onSelectDate?: (date: string) => void;
  className?: string;
}

const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const MONTHS = [
  'Janvier', 'Fevrier', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Aout', 'Septembre', 'Octobre', 'Novembre', 'Decembre',
];

function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function BookingCalendar({
  availableDates = [],
  selectedDate,
  onSelectDate,
  className,
}: BookingCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const availableSet = useMemo(
    () => new Set(availableDates),
    [availableDates],
  );

  const days = useMemo(() => {
    const { year, month } = currentMonth;
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    // Monday = 0, Sunday = 6
    let startDow = firstDay.getDay() - 1;
    if (startDow < 0) startDow = 6;

    const cells: (Date | null)[] = [];

    // Leading empty cells
    for (let i = 0; i < startDow; i++) {
      cells.push(null);
    }

    // Days of month
    for (let d = 1; d <= lastDay.getDate(); d++) {
      cells.push(new Date(year, month, d));
    }

    return cells;
  }, [currentMonth]);

  const goToPrev = useCallback(() => {
    setCurrentMonth((prev) => {
      if (prev.month === 0) return { year: prev.year - 1, month: 11 };
      return { ...prev, month: prev.month - 1 };
    });
  }, []);

  const goToNext = useCallback(() => {
    setCurrentMonth((prev) => {
      if (prev.month === 11) return { year: prev.year + 1, month: 0 };
      return { ...prev, month: prev.month + 1 };
    });
  }, []);

  return (
    <motion.div
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      className={cn(
        'rounded-xl bg-[#111111] border border-[#2A2A2A] p-5',
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={goToPrev}
          className="p-1.5 rounded-lg text-[#A0A0A0] hover:text-white hover:bg-white/5 transition-colors duration-150"
          aria-label="Mois precedent"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h4 className="text-sm font-semibold text-white font-[family-name:var(--font-display)]">
          {MONTHS[currentMonth.month]} {currentMonth.year}
        </h4>
        <button
          type="button"
          onClick={goToNext}
          className="p-1.5 rounded-lg text-[#A0A0A0] hover:text-white hover:bg-white/5 transition-colors duration-150"
          aria-label="Mois suivant"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {DAYS.map((d) => (
          <div
            key={d}
            className="text-center text-xs text-[#555555] font-[family-name:var(--font-body)] py-1"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((date, i) => {
          if (!date) {
            return <div key={`empty-${i}`} className="aspect-square" />;
          }

          const dateStr = toDateString(date);
          const isAvailable = availableSet.has(dateStr);
          const isSelected = selectedDate === dateStr;
          const isToday = toDateString(new Date()) === dateStr;

          return (
            <button
              key={dateStr}
              type="button"
              disabled={!isAvailable}
              onClick={() => isAvailable && onSelectDate?.(dateStr)}
              className={cn(
                'aspect-square flex items-center justify-center rounded-lg text-sm font-[family-name:var(--font-body)]',
                'transition-all duration-150',
                isSelected
                  ? 'bg-[#D4A532] text-[#0A0A0A] font-semibold shadow-[0_0_12px_rgba(212,165,50,0.4)]'
                  : isAvailable
                    ? 'text-white hover:bg-[#D4A532]/15 hover:text-[#D4A532] cursor-pointer'
                    : 'text-[#333333] cursor-not-allowed',
                isToday && !isSelected && 'ring-1 ring-[#D4A532]/40',
              )}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
