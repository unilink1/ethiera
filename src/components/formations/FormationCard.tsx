"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Star, Clock, Eye } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { Formation } from "@/types/formation";

interface FormationCardProps {
  formation: Formation;
  categoryName?: string;
  onClick?: () => void;
  className?: string;
}

const badgeConfig: Record<string, { label: string; bg: string; text: string }> = {
  premium: {
    label: "PREMIUM",
    bg: "bg-gradient-to-r from-[var(--gold-dark)] to-[var(--gold-primary)]",
    text: "text-black",
  },
  gratuit: {
    label: "GRATUIT",
    bg: "bg-emerald-600/90",
    text: "text-white",
  },
  nouveau: {
    label: "NOUVEAU",
    bg: "bg-blue-600/90",
    text: "text-white",
  },
};

const levelLabels: Record<string, string> = {
  debutant: "Debutant",
  intermediaire: "Intermediaire",
  avance: "Avance",
  expert: "Expert",
};

function formatDuration(minutes: number | null): string {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h${m.toString().padStart(2, "0")}`;
}

function RatingStars({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={12}
          className={cn(
            i < Math.round(rating)
              ? "fill-[var(--gold-primary)] text-[var(--gold-primary)]"
              : "text-[var(--text-muted)]"
          )}
        />
      ))}
      <span className="text-xs text-[var(--text-muted)] ml-1">({count})</span>
    </div>
  );
}

export default function FormationCard({
  formation,
  categoryName,
  onClick,
  className,
}: FormationCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const badge = formation.badge ? badgeConfig[formation.badge] : null;

  return (
    <motion.article
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={cn(
        "group relative cursor-pointer rounded-xl overflow-hidden",
        "bg-[var(--bg-secondary)] border border-[var(--border-default)]",
        "hover:border-[var(--border-gold)] hover:shadow-[0_0_20px_var(--gold-glow)]",
        "transition-[border-color,box-shadow] duration-300",
        className
      )}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        {!imageLoaded && (
          <div className="absolute inset-0 bg-[var(--bg-tertiary)] animate-pulse" />
        )}
        {formation.image_url && (
          <motion.div
            className="absolute inset-0"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <Image
              src={formation.image_url}
              alt={formation.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              onLoad={() => setImageLoaded(true)}
            />
          </motion.div>
        )}

        {/* Gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--gold-primary)] text-black font-semibold text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100"
          >
            <Eye size={16} />
            Apercu
          </motion.button>
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          {badge && (
            <span
              className={cn(
                "px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider",
                badge.bg,
                badge.text,
                formation.badge === "premium" &&
                  "shadow-[0_0_10px_var(--gold-glow)]"
              )}
            >
              {badge.label}
            </span>
          )}
          {formation.level && (
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-white/10 text-white backdrop-blur-sm">
              {levelLabels[formation.level]}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-2.5">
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

        {/* Description */}
        {formation.description_short && (
          <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
            {formation.description_short}
          </p>
        )}

        {/* Footer: Rating + Duration */}
        <div className="flex items-center justify-between pt-1.5 border-t border-[var(--border-default)]">
          <RatingStars rating={formation.rating_avg} count={formation.rating_count} />
          {formation.duration_minutes && (
            <div className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
              <Clock size={12} />
              <span>{formatDuration(formation.duration_minutes)}</span>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
