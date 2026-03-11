"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui";
import ChapterList from "@/components/formations/ChapterList";
import ProgressBar from "@/components/formations/ProgressBar";
import type { Formation, Chapter } from "@/types/formation";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ReactPlayer = dynamic(() => import("react-player") as any, { ssr: false }) as any;

export default function ChapterPage() {
  const params = useParams<{ slug: string; chapter: string }>();
  const router = useRouter();
  const supabase = createClient();

  const [formation, setFormation] = useState<Formation | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [currentChapter, setCurrentChapter] = useState<Chapter | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  const slug = params.slug;
  const chapterId = params.chapter;

  const fetchData = useCallback(async () => {
    setLoading(true);

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUserId(user?.id ?? null);

    // Fetch formation
    const { data: formationData } = await supabase
      .from("formations")
      .select("*")
      .eq("slug", slug)
      .single();

    if (!formationData) {
      router.push("/");
      return;
    }

    setFormation(formationData as Formation);

    // Fetch chapters
    const { data: chaptersData } = await supabase
      .from("chapters")
      .select("*")
      .eq("formation_id", formationData.id)
      .order("sort_order", { ascending: true });

    const chaptersList = (chaptersData ?? []) as Chapter[];
    setChapters(chaptersList);

    // Find current chapter
    const found = chaptersList.find((c) => c.id === chapterId);
    setCurrentChapter(found ?? null);

    // Fetch user progress
    if (user) {
      const { data: progress } = await supabase
        .from("user_progress")
        .select("chapter_id")
        .eq("user_id", user.id)
        .eq("formation_id", formationData.id)
        .eq("completed", true);

      if (progress) {
        setCompletedIds(
          progress.map((p: { chapter_id: string }) => p.chapter_id)
        );
      }
    }

    setLoading(false);
  }, [slug, chapterId, supabase, router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const currentIndex = chapters.findIndex((c) => c.id === chapterId);
  const prevChapter = currentIndex > 0 ? chapters[currentIndex - 1] : null;
  const nextChapter =
    currentIndex < chapters.length - 1 ? chapters[currentIndex + 1] : null;

  const progressPercentage =
    chapters.length > 0
      ? Math.round((completedIds.length / chapters.length) * 100)
      : 0;

  async function markComplete() {
    if (!userId || !formation || !currentChapter) return;
    if (completedIds.includes(currentChapter.id)) return;

    await supabase.from("user_progress").upsert(
      {
        user_id: userId,
        formation_id: formation.id,
        chapter_id: currentChapter.id,
        completed: true,
        completed_at: new Date().toISOString(),
      },
      { onConflict: "user_id,formation_id,chapter_id" }
    );

    setCompletedIds((prev) => [...prev, currentChapter.id]);
  }

  function handleChapterSelect(chapter: Chapter) {
    router.push(`/formation/${slug}/${chapter.id}`);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4A532]" />
      </div>
    );
  }

  if (!currentChapter || !formation) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <BookOpen className="h-12 w-12 text-[#555] mb-4" />
        <p className="text-[#A0A0A0]">Chapitre introuvable.</p>
        <Link
          href={`/formation/${slug}`}
          className="mt-4 text-[#D4A532] hover:underline text-sm"
        >
          Retour a la formation
        </Link>
      </div>
    );
  }

  const isCompleted = completedIds.includes(currentChapter.id);

  return (
    <div className="max-w-7xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-[#A0A0A0] mb-6">
        <Link href={`/formation/${slug}`} className="hover:text-white transition-colors">
          {formation.title}
        </Link>
        <ChevronRight size={14} />
        <span className="text-white truncate">{currentChapter.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Video Player */}
          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black border border-[#2A2A2A]">
            {currentChapter.video_url ? (
              <ReactPlayer
                url={currentChapter.video_url}
                width="100%"
                height="100%"
                controls
                playing={false}
                onEnded={markComplete}
              />
            ) : (
              <div className="flex items-center justify-center w-full h-full">
                <p className="text-[#555] text-sm">
                  Video non disponible pour le moment
                </p>
              </div>
            )}
          </div>

          {/* Chapter info */}
          <div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-xl sm:text-2xl font-bold text-white font-[family-name:var(--font-display)]">
                {currentChapter.title}
              </h1>
              {!isCompleted ? (
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<CheckCircle size={14} />}
                  onClick={markComplete}
                >
                  Terminer
                </Button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
                  <CheckCircle size={12} />
                  Termine
                </span>
              )}
            </div>
            {currentChapter.description && (
              <p className="mt-3 text-[#A0A0A0] text-sm leading-relaxed">
                {currentChapter.description}
              </p>
            )}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-[#2A2A2A]">
            {prevChapter ? (
              <Link
                href={`/formation/${slug}/${prevChapter.id}`}
                className={cn(
                  "flex items-center gap-2 text-sm text-[#A0A0A0] hover:text-white transition-colors",
                  "px-4 py-2 rounded-lg hover:bg-white/5"
                )}
              >
                <ChevronLeft size={16} />
                <span className="hidden sm:inline truncate max-w-[200px]">
                  {prevChapter.title}
                </span>
                <span className="sm:hidden">Precedent</span>
              </Link>
            ) : (
              <div />
            )}
            {nextChapter ? (
              <Link
                href={`/formation/${slug}/${nextChapter.id}`}
                className={cn(
                  "flex items-center gap-2 text-sm text-[#D4A532] hover:text-[#E8C547] transition-colors",
                  "px-4 py-2 rounded-lg hover:bg-[#D4A532]/5"
                )}
              >
                <span className="hidden sm:inline truncate max-w-[200px]">
                  {nextChapter.title}
                </span>
                <span className="sm:hidden">Suivant</span>
                <ChevronRight size={16} />
              </Link>
            ) : (
              <Link
                href={`/formation/${slug}`}
                className={cn(
                  "flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300 transition-colors",
                  "px-4 py-2 rounded-lg hover:bg-emerald-500/5"
                )}
              >
                Terminer la formation
                <CheckCircle size={16} />
              </Link>
            )}
          </div>
        </div>

        {/* Sidebar - Chapter list */}
        <div className="lg:col-span-1">
          <div className="sticky top-8 rounded-xl border border-[#2A2A2A] bg-[#111] overflow-hidden">
            <div className="p-4 border-b border-[#2A2A2A]">
              <h3 className="text-sm font-semibold text-white mb-3">
                Chapitres
              </h3>
              <ProgressBar percentage={progressPercentage} size="sm" />
            </div>
            <div className="max-h-[60vh] overflow-y-auto">
              <ChapterList
                chapters={chapters}
                activeChapterId={chapterId}
                completedChapterIds={completedIds}
                onChapterSelect={handleChapterSelect}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
