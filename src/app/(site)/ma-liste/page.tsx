'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
  Bookmark,
  Play,
  RotateCcw,
  Trash2,
  StickyNote,
  Clock,
  Check,
  X,
  BookmarkX,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { fadeInUp, staggerContainer } from '@/lib/animations/variants';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import type { Formation } from '@/types/formation';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface BookmarkedFormation {
  id: string;
  formation: Formation;
  note: string | null;
  progress: number;
  created_at: string;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
function formatDuration(minutes: number | null): string {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h${m.toString().padStart(2, '0')}`;
}

/* ------------------------------------------------------------------ */
/*  BookmarkCard                                                       */
/* ------------------------------------------------------------------ */
function BookmarkCard({
  item,
  onDelete,
  onSaveNote,
  onNavigate,
}: {
  item: BookmarkedFormation;
  onDelete: () => void;
  onSaveNote: (note: string) => void;
  onNavigate: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [noteText, setNoteText] = useState(item.note ?? '');
  const [imageLoaded, setImageLoaded] = useState(false);
  const isComplete = item.progress >= 100;

  function handleSave() {
    onSaveNote(noteText);
    setEditing(false);
  }

  return (
    <motion.div
      variants={fadeInUp}
      layout
      exit={{ opacity: 0, x: -30, transition: { duration: 0.3 } }}
      className="group bg-[#111111] border border-[#2A2A2A] rounded-xl overflow-hidden hover:border-[#D4A532]/30 transition-all duration-300 flex flex-col sm:flex-row"
    >
      {/* Image */}
      <div
        className="relative w-full sm:w-56 md:w-64 flex-shrink-0 aspect-[16/9] sm:aspect-auto sm:min-h-[160px] cursor-pointer"
        onClick={onNavigate}
      >
        {!imageLoaded && (
          <div className="absolute inset-0 bg-[#1A1A1A] animate-pulse" />
        )}
        {item.formation.image_url && (
          <Image
            src={item.formation.image_url}
            alt={item.formation.title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 256px"
            onLoad={() => setImageLoaded(true)}
          />
        )}
        {/* Progress bar */}
        {item.progress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#1A1A1A]">
            <motion.div
              className="h-full bg-gradient-to-r from-[#D4A532] to-[#E8C547]"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, item.progress)}%` }}
              transition={{ duration: 0.6 }}
            />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <h3
            className="font-[family-name:var(--font-display)] text-base font-semibold text-white line-clamp-2 cursor-pointer hover:text-[#D4A532] transition-colors"
            onClick={onNavigate}
          >
            {item.formation.title}
          </h3>

          <div className="flex items-center gap-3">
            {item.formation.duration_minutes && (
              <span className="flex items-center gap-1 text-xs text-[#666666] font-[family-name:var(--font-body)]">
                <Clock size={12} />
                {formatDuration(item.formation.duration_minutes)}
              </span>
            )}
            {item.progress > 0 && (
              <span className="text-xs text-[#D4A532] font-[family-name:var(--font-body)]">
                {item.progress}% termine
              </span>
            )}
          </div>

          {/* Note area */}
          {editing ? (
            <div className="flex items-start gap-2 mt-2">
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Ajouter une note..."
                className="flex-1 min-h-[60px] px-3 py-2 rounded-lg bg-white/5 border border-[#2A2A2A] text-white text-xs font-[family-name:var(--font-body)] placeholder:text-[#555555] focus:outline-none focus:border-[#D4A532] resize-y"
                autoFocus
              />
              <div className="flex flex-col gap-1">
                <button
                  onClick={handleSave}
                  className="p-1.5 rounded-md bg-[#D4A532]/15 text-[#D4A532] hover:bg-[#D4A532]/25 transition-colors"
                >
                  <Check size={14} />
                </button>
                <button
                  onClick={() => {
                    setNoteText(item.note ?? '');
                    setEditing(false);
                  }}
                  className="p-1.5 rounded-md bg-white/5 text-[#666666] hover:bg-white/10 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ) : item.note ? (
            <button
              onClick={() => setEditing(true)}
              className="text-left mt-2 px-3 py-2 rounded-lg bg-[#D4A532]/5 border border-[#D4A532]/15 w-full"
            >
              <p className="text-xs text-[#A0A0A0] font-[family-name:var(--font-body)] line-clamp-2">
                <StickyNote
                  size={11}
                  className="inline mr-1.5 text-[#D4A532]"
                />
                {item.note}
              </p>
            </button>
          ) : (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-1.5 text-xs text-[#666666] hover:text-[#A0A0A0] transition-colors font-[family-name:var(--font-body)] mt-1"
            >
              <StickyNote size={12} />
              Ajouter une note
            </button>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-2">
          <Button
            variant={isComplete ? 'secondary' : 'primary'}
            size="sm"
            icon={isComplete ? <RotateCcw size={14} /> : <Play size={14} />}
            onClick={onNavigate}
          >
            {isComplete ? 'Revoir' : 'Reprendre'}
          </Button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onDelete}
            className="p-2 rounded-lg text-[#666666] hover:text-red-400 hover:bg-red-400/10 transition-colors"
            title="Retirer de ma liste"
          >
            <Trash2 size={16} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function MaListePage() {
  const router = useRouter();
  const [bookmarks, setBookmarks] = useState<BookmarkedFormation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBookmarks() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setLoading(false);
          return;
        }

        const { data } = await supabase
          .from('bookmarks')
          .select('id, note, created_at, formation:formations(*)')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (data) {
          // Also fetch progress for these formations
          const formationIds = data
            .filter((d: any) => d.formation)
            .map((d: any) => (d.formation as Formation).id);

          let progressMap: Record<string, number> = {};
          if (formationIds.length > 0) {
            const { data: progressData } = await supabase
              .from('user_progress')
              .select('formation_id, progress')
              .eq('user_id', user.id)
              .in('formation_id', formationIds);

            if (progressData) {
              progressData.forEach((p: any) => {
                progressMap[p.formation_id] = p.progress ?? 0;
              });
            }
          }

          const mapped: BookmarkedFormation[] = data
            .filter((d: any) => d.formation)
            .map((d: any) => ({
              id: d.id,
              formation: d.formation as Formation,
              note: d.note,
              progress: progressMap[(d.formation as Formation).id] ?? 0,
              created_at: d.created_at,
            }));

          setBookmarks(mapped);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    fetchBookmarks();
  }, []);

  async function handleDelete(bookmarkId: string) {
    setBookmarks((prev) => prev.filter((b) => b.id !== bookmarkId));
    try {
      const supabase = createClient();
      await supabase.from('bookmarks').delete().eq('id', bookmarkId);
    } catch {
      // ignore, optimistic update
    }
  }

  async function handleSaveNote(bookmarkId: string, note: string) {
    setBookmarks((prev) =>
      prev.map((b) => (b.id === bookmarkId ? { ...b, note } : b))
    );
    try {
      const supabase = createClient();
      await supabase.from('bookmarks').update({ note }).eq('id', bookmarkId);
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div variants={fadeInUp} initial="hidden" animate="visible">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#D4A532]/10 flex items-center justify-center">
            <Bookmark size={20} className="text-[#D4A532]" />
          </div>
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl font-bold text-white">
              Ma liste
            </h1>
            <p className="text-[#A0A0A0] text-sm font-[family-name:var(--font-body)]">
              {bookmarks.length} formation{bookmarks.length !== 1 ? 's' : ''}{' '}
              sauvegardee{bookmarks.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Content */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-4 flex gap-4"
            >
              <Skeleton className="w-56 h-36 rounded-lg shrink-0" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-3 w-1/4" />
                <Skeleton className="h-12 w-full rounded-lg mt-2" />
                <Skeleton className="h-8 w-28 rounded-lg mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
          {bookmarks.length > 0 ? (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="space-y-4"
            >
              {bookmarks.map((bm) => (
                <BookmarkCard
                  key={bm.id}
                  item={bm}
                  onDelete={() => handleDelete(bm.id)}
                  onSaveNote={(note) => handleSaveNote(bm.id, note)}
                  onNavigate={() =>
                    router.push(`/formations/${bm.formation.slug}`)
                  }
                />
              ))}
            </motion.div>
          ) : (
            <motion.div
              variants={fadeInUp}
              initial="hidden"
              animate="visible"
              className="flex flex-col items-center justify-center py-24 text-center"
            >
              <div className="w-16 h-16 rounded-full bg-[#1A1A1A] flex items-center justify-center mb-4">
                <BookmarkX size={28} className="text-[#666666]" />
              </div>
              <h3 className="text-white font-[family-name:var(--font-display)] text-lg mb-2">
                Votre liste est vide
              </h3>
              <p className="text-[#666666] font-[family-name:var(--font-body)] text-sm max-w-md">
                Sauvegardez des formations pour les retrouver facilement ici.
              </p>
              <Button
                variant="secondary"
                className="mt-6"
                onClick={() => router.push('/rechercher')}
              >
                Explorer les formations
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
