"use client";

import { useState, useRef, useCallback } from "react";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
import ReactPlayerBase from "react-player";
const ReactPlayer = ReactPlayerBase as any;
interface OnProgressProps { played: number; playedSeconds: number; loaded: number; loadedSeconds: number; }
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  SkipForward,
  SkipBack,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { Chapter } from "@/types/formation";

interface FormationPlayerProps {
  chapter: Chapter;
  onEnded?: () => void;
  onProgress?: (played: number) => void;
  onNextChapter?: () => void;
  onPrevChapter?: () => void;
  className?: string;
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function FormationPlayer({
  chapter,
  onEnded,
  onProgress,
  onNextChapter,
  onPrevChapter,
  className,
}: FormationPlayerProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [played, setPlayed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [seeking, setSeeking] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [ready, setReady] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resetHideTimer = useCallback(() => {
    setShowControls(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (playing) setShowControls(false);
    }, 3000);
  }, [playing]);

  const handleProgress = useCallback(
    (state: OnProgressProps) => {
      if (!seeking) {
        setPlayed(state.played);
        onProgress?.(state.played);
      }
    },
    [seeking, onProgress]
  );

  const handleSeek = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = parseFloat(e.target.value);
      setPlayed(value);
      playerRef.current?.seekTo(value, "fraction");
    },
    []
  );

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      containerRef.current.requestFullscreen();
    }
  }, []);

  return (
    <div className={cn("space-y-4", className)}>
      {/* Player container */}
      <div
        ref={containerRef}
        onMouseMove={resetHideTimer}
        onMouseLeave={() => playing && setShowControls(false)}
        className="relative aspect-video rounded-xl overflow-hidden bg-black border border-[var(--border-default)] group"
      >
        {/* Skeleton loading */}
        {!ready && (
          <div className="absolute inset-0 bg-[var(--bg-tertiary)] animate-pulse flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-[var(--bg-hover)]" />
          </div>
        )}

        <ReactPlayer
          ref={playerRef}
          url={chapter.video_url ?? ""}
          playing={playing}
          muted={muted}
          width="100%"
          height="100%"
          onReady={() => setReady(true)}
          onProgress={handleProgress}
          onDuration={setDuration}
          onEnded={() => {
            setPlaying(false);
            onEnded?.();
          }}
          style={{ position: "absolute", top: 0, left: 0 }}
        />

        {/* Controls overlay */}
        <AnimatePresence>
          {showControls && ready && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 flex flex-col justify-end"
            >
              {/* Center play/pause */}
              <button
                onClick={() => setPlaying((p) => !p)}
                className="absolute inset-0 flex items-center justify-center"
                aria-label={playing ? "Pause" : "Lecture"}
              >
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="w-16 h-16 rounded-full bg-[var(--gold-primary)]/90 flex items-center justify-center backdrop-blur-sm shadow-[0_0_30px_var(--gold-glow)]"
                >
                  {playing ? (
                    <Pause size={28} className="text-black" />
                  ) : (
                    <Play size={28} className="text-black ml-1" />
                  )}
                </motion.div>
              </button>

              {/* Bottom bar */}
              <div className="relative z-10 px-4 pb-4 space-y-2">
                {/* Progress slider */}
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.001}
                  value={played}
                  onMouseDown={() => setSeeking(true)}
                  onMouseUp={() => setSeeking(false)}
                  onChange={handleSeek}
                  className="w-full h-1 appearance-none bg-white/20 rounded-full cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[var(--gold-primary)]"
                  style={{
                    background: `linear-gradient(to right, var(--gold-primary) ${played * 100}%, rgba(255,255,255,0.2) ${played * 100}%)`,
                  }}
                />

                {/* Controls row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {/* Play/Pause */}
                    <button
                      onClick={() => setPlaying((p) => !p)}
                      className="text-white hover:text-[var(--gold-primary)] transition-colors"
                      aria-label={playing ? "Pause" : "Lecture"}
                    >
                      {playing ? <Pause size={18} /> : <Play size={18} />}
                    </button>

                    {/* Prev / Next */}
                    {onPrevChapter && (
                      <button
                        onClick={onPrevChapter}
                        className="text-white hover:text-[var(--gold-primary)] transition-colors"
                        aria-label="Chapitre precedent"
                      >
                        <SkipBack size={18} />
                      </button>
                    )}
                    {onNextChapter && (
                      <button
                        onClick={onNextChapter}
                        className="text-white hover:text-[var(--gold-primary)] transition-colors"
                        aria-label="Chapitre suivant"
                      >
                        <SkipForward size={18} />
                      </button>
                    )}

                    {/* Time */}
                    <span className="text-xs font-mono text-[var(--text-secondary)]">
                      {formatTime(played * duration)} / {formatTime(duration)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Mute */}
                    <button
                      onClick={() => setMuted((m) => !m)}
                      className="text-white hover:text-[var(--gold-primary)] transition-colors"
                      aria-label={muted ? "Activer le son" : "Couper le son"}
                    >
                      {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                    </button>

                    {/* Fullscreen */}
                    <button
                      onClick={toggleFullscreen}
                      className="text-white hover:text-[var(--gold-primary)] transition-colors"
                      aria-label="Plein ecran"
                    >
                      <Maximize size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Chapter info below player */}
      <div className="px-1 space-y-2">
        <h3 className="font-display text-lg font-semibold text-white">
          {chapter.title}
        </h3>
        {chapter.description && (
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {chapter.description}
          </p>
        )}
        {chapter.documents.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {chapter.documents.map((doc) => (
              <a
                key={doc.url}
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--bg-tertiary)] text-[var(--gold-primary)] border border-[var(--border-default)] hover:border-[var(--border-gold)] transition-colors"
              >
                {doc.name}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
