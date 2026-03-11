export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Star, Clock, BookOpen, User, ArrowRight, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils/cn";
import { LEVELS, BADGE_STYLES } from "@/lib/utils/constants";
import type { Formation, Chapter } from "@/types/formation";
import type { Coach } from "@/types/coach";

function formatDuration(minutes: number | null): string {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h}h`;
  return `${h}h${m.toString().padStart(2, "0")}`;
}

function renderStars(rating: number) {
  return Array.from({ length: 5 }, (_, i) => (
    <Star
      key={i}
      size={14}
      className={cn(
        i < Math.round(rating) ? "text-[#D4A532] fill-[#D4A532]" : "text-[#3A3A3A]"
      )}
    />
  ));
}

export default async function FormationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  // Fetch formation by slug
  const { data: formation, error } = await supabase
    .from("formations")
    .select("*")
    .eq("slug", slug)
    .eq("status", "publie")
    .single();

  if (error || !formation) {
    notFound();
  }

  const f = formation as Formation;

  // Fetch chapters
  const { data: chapters } = await supabase
    .from("chapters")
    .select("*")
    .eq("formation_id", f.id)
    .order("sort_order", { ascending: true });

  const chapterList = (chapters ?? []) as Chapter[];

  // Fetch coach info
  let coach: Coach | null = null;
  if (f.coach_id) {
    const { data: coachData } = await supabase
      .from("coaches")
      .select("*")
      .eq("id", f.coach_id)
      .single();
    coach = coachData as Coach | null;
  }

  // Check user progress
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let completedChapterIds: string[] = [];
  let hasStarted = false;

  if (user) {
    const { data: progress } = await supabase
      .from("user_progress")
      .select("chapter_id")
      .eq("user_id", user.id)
      .eq("formation_id", f.id)
      .eq("completed", true);

    if (progress && progress.length > 0) {
      completedChapterIds = progress.map((p: { chapter_id: string }) => p.chapter_id);
      hasStarted = true;
    }
  }

  const firstChapter = chapterList[0];
  // Find the first non-completed chapter for "Reprendre"
  const nextChapter =
    chapterList.find((c) => !completedChapterIds.includes(c.id)) ?? firstChapter;

  const totalDuration = chapterList.reduce(
    (sum, c) => sum + (c.duration_minutes ?? 0),
    0
  );

  const levelConfig = f.level ? LEVELS[f.level] : null;
  const badgeConfig = f.badge ? BADGE_STYLES[f.badge] : null;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Banner */}
      <div className="relative w-full h-64 sm:h-80 lg:h-96 rounded-2xl overflow-hidden mb-8">
        {f.image_url ? (
          <Image
            src={f.image_url}
            alt={f.title}
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#1A1A1A] to-[#0A0A0A]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

        {/* Badges overlay */}
        <div className="absolute top-4 left-4 flex gap-2">
          {badgeConfig && (
            <span
              className={cn(
                "px-3 py-1 rounded-full text-xs font-semibold border",
                badgeConfig.bg,
                badgeConfig.text,
                badgeConfig.border
              )}
            >
              {badgeConfig.label}
            </span>
          )}
          {levelConfig && (
            <span
              className={cn(
                "px-3 py-1 rounded-full text-xs font-semibold bg-white/10 border border-white/20",
                levelConfig.color
              )}
            >
              {levelConfig.label}
            </span>
          )}
        </div>

        {/* Title overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white font-[family-name:var(--font-display)] mb-2">
            {f.title}
          </h1>
          {f.description_short && (
            <p className="text-[#A0A0A0] text-sm sm:text-base max-w-2xl">
              {f.description_short}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Meta info */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-[#A0A0A0]">
            {f.rating_count > 0 && (
              <div className="flex items-center gap-1.5">
                <div className="flex">{renderStars(f.rating_avg)}</div>
                <span className="text-white font-medium">
                  {f.rating_avg.toFixed(1)}
                </span>
                <span>({f.rating_count} avis)</span>
              </div>
            )}
            {totalDuration > 0 && (
              <div className="flex items-center gap-1.5">
                <Clock size={14} />
                <span>{formatDuration(totalDuration)}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <BookOpen size={14} />
              <span>
                {chapterList.length} chapitre{chapterList.length > 1 ? "s" : ""}
              </span>
            </div>
          </div>

          {/* Coach info */}
          {coach && (
            <div className="flex items-center gap-4 p-4 rounded-xl bg-[#111] border border-[#2A2A2A]">
              <div className="w-12 h-12 rounded-full bg-[#1A1A1A] overflow-hidden flex items-center justify-center flex-shrink-0">
                {coach.photo_url ? (
                  <Image
                    src={coach.photo_url}
                    alt={coach.name}
                    width={48}
                    height={48}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <User size={20} className="text-[#555]" />
                )}
              </div>
              <div>
                <p className="text-white font-medium text-sm">{coach.name}</p>
                {coach.specialty && (
                  <p className="text-[#A0A0A0] text-xs">{coach.specialty}</p>
                )}
              </div>
            </div>
          )}

          {/* Description */}
          {f.description_long && (
            <div>
              <h2 className="text-lg font-semibold text-white font-[family-name:var(--font-display)] mb-3">
                A propos de cette formation
              </h2>
              <div className="text-[#A0A0A0] text-sm leading-relaxed whitespace-pre-line">
                {f.description_long}
              </div>
            </div>
          )}

          {/* Chapter list */}
          <div>
            <h2 className="text-lg font-semibold text-white font-[family-name:var(--font-display)] mb-4">
              Contenu de la formation
            </h2>
            <ol className="space-y-2">
              {chapterList.map((chapter, index) => {
                const isCompleted = completedChapterIds.includes(chapter.id);
                return (
                  <li key={chapter.id}>
                    <Link
                      href={`/formation/${slug}/${chapter.id}`}
                      className={cn(
                        "flex items-center gap-4 p-4 rounded-xl border transition-all duration-200",
                        isCompleted
                          ? "bg-emerald-500/5 border-emerald-500/20"
                          : "bg-[#111] border-[#2A2A2A] hover:border-[#D4A532]/40 hover:bg-[#151515]"
                      )}
                    >
                      <div
                        className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                          isCompleted
                            ? "bg-emerald-500/20 text-emerald-400"
                            : "bg-[#1A1A1A] text-[#A0A0A0]"
                        )}
                      >
                        {isCompleted ? "\u2713" : index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {chapter.title}
                        </p>
                        {chapter.duration_minutes && (
                          <p className="text-xs text-[#666] mt-0.5">
                            {formatDuration(chapter.duration_minutes)}
                          </p>
                        )}
                      </div>
                      <ChevronRight size={16} className="text-[#555] flex-shrink-0" />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* CTA Card */}
          <div className="sticky top-8 p-6 rounded-2xl bg-[#111] border border-[#2A2A2A]">
            {completedChapterIds.length > 0 && (
              <div className="mb-4">
                <div className="flex justify-between text-xs text-[#A0A0A0] mb-1.5">
                  <span>Progression</span>
                  <span className="text-[#D4A532]">
                    {Math.round(
                      (completedChapterIds.length / chapterList.length) * 100
                    )}
                    %
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#1A1A1A] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#D4A532] to-[#E8C547] transition-all duration-500"
                    style={{
                      width: `${(completedChapterIds.length / chapterList.length) * 100}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {nextChapter && (
              <Link
                href={`/formation/${slug}/${nextChapter.id}`}
                className={cn(
                  "flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl",
                  "bg-gradient-to-r from-[#D4A532] to-[#E8C547] text-black font-semibold text-sm",
                  "hover:shadow-[0_0_30px_rgba(212,165,50,0.4)] transition-shadow duration-300"
                )}
              >
                {hasStarted ? "Reprendre" : "Commencer"}
                <ArrowRight size={16} />
              </Link>
            )}

            <div className="mt-4 space-y-3 text-sm text-[#A0A0A0]">
              <div className="flex justify-between">
                <span>Chapitres</span>
                <span className="text-white">{chapterList.length}</span>
              </div>
              {totalDuration > 0 && (
                <div className="flex justify-between">
                  <span>Duree totale</span>
                  <span className="text-white">{formatDuration(totalDuration)}</span>
                </div>
              )}
              {f.level && levelConfig && (
                <div className="flex justify-between">
                  <span>Niveau</span>
                  <span className={levelConfig.color}>{levelConfig.label}</span>
                </div>
              )}
            </div>
          </div>

          {/* Related formations placeholder */}
          <div className="p-6 rounded-2xl bg-[#111] border border-[#2A2A2A]">
            <h3 className="text-sm font-semibold text-white font-[family-name:var(--font-display)] mb-3">
              Formations similaires
            </h3>
            <p className="text-xs text-[#555]">
              Les recommandations apparaitront bientot ici.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
