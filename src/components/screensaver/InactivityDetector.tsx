'use client';

import { useState, useEffect, type ReactNode } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useInactivity } from '@/hooks/useInactivity';
import { createClient } from '@/lib/supabase/client';
import type { ScreensaverImage } from '@/types/screensaver';
import { ScreenSaver } from './ScreenSaver';

interface InactivityDetectorProps {
  children: ReactNode;
  timeoutSeconds?: number;
  durationPerImage?: number;
}

export function InactivityDetector({
  children,
  timeoutSeconds = 120,
  durationPerImage = 8,
}: InactivityDetectorProps) {
  const { isInactive, resetTimer } = useInactivity(timeoutSeconds);
  const [images, setImages] = useState<ScreensaverImage[]>([]);

  useEffect(() => {
    const supabase = createClient();

    async function fetchImages() {
      const { data } = await supabase
        .from('screensaver_images')
        .select('*')
        .eq('active', true)
        .order('sort_order', { ascending: true });

      if (data) {
        setImages(data as ScreensaverImage[]);
      }
    }

    fetchImages();
  }, []);

  return (
    <>
      {children}
      <AnimatePresence>
        {isInactive && images.length > 0 && (
          <ScreenSaver
            images={images}
            durationPerImage={durationPerImage}
            onDismiss={resetTimer}
          />
        )}
      </AnimatePresence>
    </>
  );
}
