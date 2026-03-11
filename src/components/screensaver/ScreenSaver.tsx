'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ScreensaverImage } from '@/types/screensaver';

interface ScreenSaverProps {
  images: ScreensaverImage[];
  durationPerImage?: number;
  onDismiss?: () => void;
}

export function ScreenSaver({
  images,
  durationPerImage = 8,
  onDismiss,
}: ScreenSaverProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const advance = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(advance, durationPerImage * 1000);
    return () => clearInterval(interval);
  }, [advance, durationPerImage, images.length]);

  if (images.length === 0) return null;

  const current = images[currentIndex];

  return (
    <motion.div
      className="fixed inset-0 z-[100] bg-[#0A0A0A] cursor-pointer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      onClick={onDismiss}
      role="presentation"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2, ease: 'easeInOut' }}
        >
          <img
            src={current.image_url}
            alt={current.title ?? ''}
            className="h-full w-full object-cover"
            draggable={false}
          />
        </motion.div>
      </AnimatePresence>

      {/* ETHIERA logo overlay */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center pointer-events-none">
        <motion.span
          className="text-3xl font-[family-name:var(--font-display)] tracking-[0.3em] text-white/30 select-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
        >
          ETHIERA
        </motion.span>
      </div>
    </motion.div>
  );
}
