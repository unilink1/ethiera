"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Clock, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { Formation } from "@/types/formation";
import ProgressBar from "./ProgressBar";

interface FormationCardHorizontalProps {
  formation: Formation;
  categoryName?: string;
  progress?: number;
  onClick?: () => void;
  onResume?: () => void;
  className?: string;
}

function formatDuration(minutes: number | null): string {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h${m.toString().padStart(2, "0")}`;
}

export default function FormationCardHorizontal({
  formation,
  categoryName,
  progress = 0,
  onClick,
  onResume,
  className,
}: FormationCardHorizontalProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const isComplete = progress >= 100;

  return (
    <motion.article
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className={cn(
        "group relative cursor-pointer rounded-xl overflow-hidden",
        "bg-[var(--bg-secondary)] border border-[var(--border-default)]",
        "hover:border-[var(--border-gold)] hover:shadow-[0_0_20px_var(--gold-glow)]",
        "transition-[border-color,box-shadow] duration-300",
        "flex flex-col sm:flex-row",
        className
      )}
    >
      {/* Image */}
      <div className="relative w-full sm:w-56 md:w-64 flex-shrink-0 aspect-[16/9] sm:aspect-auto sm:min-h-[140px]">
        {!imageLoaded && (
          <div className="absolute inset-0 bg-[var(--bg-tertiary)] animate-pulse" />
        )}
        {formation.image_url && (
          <Image
            src={formation.image_url}
            alt={formation.title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 256px"
            onLoad={() => setImageLoaded(true)}
          />
        )}
        {/* Progress overlay on image */}
        {progress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-[var(--bg-tertiary)]">
            <motion.div
              className="h-full bg-gradient-to-r from-[var(--gold-dark)] via-[var(--gold-primary)] to-[var(--gold-light)]"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, progress)}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          {/* Category */}
          {categoryName && (
            <span className="inline-block text-[10px] font-mono uppercase tracking-widest text-[var(--gold-primary)]">
              {categoryName}
            </span>
          )}

          {/* Title */}
          <h3 className="font-display text-base font-semibold text-white leading-snug line-clamp-2">
            {formation.title}
          </h3>

          {/* Meta: Duration */}
          {formation.duration_minutes && (
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <Clock size={13} />
              <span>{formatDuration(formation.duration_minutes)}</span>
            </div>
          )}
        </div>

        {/* Progress + Action */}
        <div className="space-y-3">
          <ProgressBar percentage={progress} size="sm" />

          <div className="flex items-center gap-3">
            <motion.button
              onClick={(e) => {
                e.stopPropagation();
                onResume?.();
              }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors",
                isComplete
                  ? "bg-[var(--bg-tertiary)] text-[var(--gold-primary)] border border-[var(--border-gold)] hover:bg-[var(--bg-hover)]"
                  : "bg-[var(--gold-primary)] text-black hover:bg-[var(--gold-light)]"
              )}
            >
              {isComplete ? (
                <>
                  <RotateCcw size={14} />
                  Revoir
                </>
              ) : (
                <>
                  <Play size={14} />
                  Reprendre
                </>
              )}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
