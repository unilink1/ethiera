"use client";

import { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, FreeMode } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";
import type { Formation } from "@/types/formation";
import FormationCard from "./FormationCard";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/free-mode";

interface FormationCarouselProps {
  title: string;
  formations: Formation[];
  categoryNameMap?: Record<string, string>;
  onCardClick?: (formation: Formation) => void;
  className?: string;
}

export default function FormationCarousel({
  title,
  formations,
  categoryNameMap,
  onCardClick,
  className,
}: FormationCarouselProps) {
  const swiperRef = useRef<SwiperType | null>(null);

  return (
    <section className={cn("w-full", className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-xl md:text-2xl font-bold text-white">
          {title}
        </h2>

        {/* Navigation arrows */}
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label="Precedent"
            className="flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--gold-primary)] hover:border-[var(--border-gold)] hover:bg-[var(--bg-hover)] transition-colors"
          >
            <ChevronLeft size={18} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => swiperRef.current?.slideNext()}
            aria-label="Suivant"
            className="flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] text-[var(--gold-primary)] hover:border-[var(--border-gold)] hover:bg-[var(--bg-hover)] transition-colors"
          >
            <ChevronRight size={18} />
          </motion.button>
        </div>
      </div>

      {/* Swiper */}
      <Swiper
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        modules={[Navigation, FreeMode]}
        spaceBetween={20}
        slidesPerView={1}
        freeMode={{
          enabled: true,
          momentum: true,
          momentumRatio: 0.5,
        }}
        breakpoints={{
          640: { slidesPerView: 2, spaceBetween: 20 },
          1024: { slidesPerView: 3, spaceBetween: 24 },
        }}
        className="!overflow-visible"
      >
        {formations.map((formation) => (
          <SwiperSlide key={formation.id}>
            <FormationCard
              formation={formation}
              categoryName={
                formation.category_id && categoryNameMap
                  ? categoryNameMap[formation.category_id]
                  : undefined
              }
              onClick={() => onCardClick?.(formation)}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
