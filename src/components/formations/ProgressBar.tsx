"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

interface ProgressBarProps {
  percentage: number;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function ProgressBar({
  percentage,
  showLabel = true,
  size = "md",
  className,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, percentage));

  const heightMap = {
    sm: "h-1.5",
    md: "h-2.5",
    lg: "h-3.5",
  } as const;

  return (
    <div className={cn("w-full", className)}>
      {showLabel && (
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-mono text-[var(--text-secondary)]">
            Progression
          </span>
          <span className="text-xs font-mono text-[var(--gold-primary)]">
            {clamped}%
          </span>
        </div>
      )}
      <div
        className={cn(
          "w-full rounded-full bg-[var(--bg-tertiary)] overflow-hidden",
          heightMap[size]
        )}
      >
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[var(--gold-dark)] via-[var(--gold-primary)] to-[var(--gold-light)]"
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
