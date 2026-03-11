"use client";

import { motion } from "framer-motion";
import { Play, CheckCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { Chapter } from "@/types/formation";

interface ChapterListProps {
  chapters: Chapter[];
  activeChapterId?: string;
  completedChapterIds?: string[];
  onChapterSelect?: (chapter: Chapter) => void;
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

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -12 },
  visible: { opacity: 1, x: 0 },
};

export default function ChapterList({
  chapters,
  activeChapterId,
  completedChapterIds = [],
  onChapterSelect,
  className,
}: ChapterListProps) {
  const sorted = [...chapters].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <motion.ol
      variants={listVariants}
      initial="hidden"
      animate="visible"
      className={cn("space-y-1", className)}
    >
      {sorted.map((chapter, index) => {
        const isActive = chapter.id === activeChapterId;
        const isCompleted = completedChapterIds.includes(chapter.id);

        return (
          <motion.li
            key={chapter.id}
            variants={itemVariants}
            onClick={() => onChapterSelect?.(chapter)}
            className={cn(
              "group flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-colors duration-200",
              isActive
                ? "bg-[var(--gold-glow)] border border-[var(--border-gold-strong)]"
                : "border border-transparent hover:bg-[var(--bg-hover)] hover:border-[var(--border-default)]"
            )}
          >
            {/* Number / Status icon */}
            <div
              className={cn(
                "flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0 text-xs font-bold",
                isCompleted
                  ? "bg-emerald-600/20 text-emerald-400"
                  : isActive
                    ? "bg-[var(--gold-primary)] text-black"
                    : "bg-[var(--bg-tertiary)] text-[var(--text-muted)] group-hover:text-white"
              )}
            >
              {isCompleted ? (
                <CheckCircle size={16} />
              ) : (
                <span>{index + 1}</span>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <h4
                className={cn(
                  "text-sm font-medium leading-snug truncate",
                  isActive
                    ? "text-[var(--gold-primary)]"
                    : isCompleted
                      ? "text-[var(--text-secondary)]"
                      : "text-white"
                )}
              >
                {chapter.title}
              </h4>
              {chapter.duration_minutes && (
                <div className="flex items-center gap-1 mt-0.5 text-[11px] text-[var(--text-muted)]">
                  <Clock size={10} />
                  <span>{formatDuration(chapter.duration_minutes)}</span>
                </div>
              )}
            </div>

            {/* Play icon */}
            <div
              className={cn(
                "flex-shrink-0 transition-colors",
                isActive
                  ? "text-[var(--gold-primary)]"
                  : "text-[var(--text-muted)] group-hover:text-[var(--gold-primary)]"
              )}
            >
              <Play size={16} />
            </div>
          </motion.li>
        );
      })}
    </motion.ol>
  );
}
