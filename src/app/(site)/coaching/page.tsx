'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import {
  Calendar,
  Clock,
  Users,
  Video,
  Star,
  ChevronLeft,
  ChevronRight,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { fadeInUp, staggerContainer, scaleIn } from '@/lib/animations/variants';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import type { Coach } from '@/types/coach';
import type { Masterclass } from '@/types/masterclass';

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDuration(minutes: number | null): string {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h${m.toString().padStart(2, '0')}`;
}

/* ------------------------------------------------------------------ */
/*  MasterclassCard                                                    */
/* ------------------------------------------------------------------ */
function MasterclassCard({ mc }: { mc: Masterclass }) {
  return (
    <motion.div
      variants={fadeInUp}
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="group bg-[#111111] border border-[#2A2A2A] rounded-xl overflow-hidden hover:border-[#D4A532]/40 hover:shadow-[0_0_25px_rgba(212,165,50,0.12)] transition-all duration-300"
    >
      {/* Image */}
      <div className="relative aspect-video overflow-hidden">
        {mc.image_url ? (
          <Image
            src={mc.image_url}
            alt={mc.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#1A1A1A] to-[#111111] flex items-center justify-center">
            <Video size={32} className="text-[#2A2A2A]" />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <Badge variant="premium" className="text-[10px]">
            Masterclass
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 space-y-3">
        <h3 className="font-[family-name:var(--font-display)] text-base font-semibold text-white line-clamp-2">
          {mc.title}
        </h3>

        {mc.description && (
          <p className="text-xs text-[#A0A0A0] line-clamp-2 font-[family-name:var(--font-body)]">
            {mc.description}
          </p>
        )}

        <div className="space-y-2 pt-2">
          <div className="flex items-center gap-2 text-xs text-[#A0A0A0] font-[family-name:var(--font-body)]">
            <Calendar size={13} className="text-[#D4A532]" />
            {formatDate(mc.scheduled_at)}
          </div>
          {mc.duration_minutes && (
            <div className="flex items-center gap-2 text-xs text-[#A0A0A0] font-[family-name:var(--font-body)]">
              <Clock size={13} className="text-[#D4A532]" />
              {formatDuration(mc.duration_minutes)}
            </div>
          )}
          {mc.max_participants && (
            <div className="flex items-center gap-2 text-xs text-[#A0A0A0] font-[family-name:var(--font-body)]">
              <Users size={13} className="text-[#D4A532]" />
              {mc.max_participants} places max
            </div>
          )}
        </div>

        <Button variant="primary" size="md" className="w-full mt-3">
          Reserver ma place
        </Button>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  CoachCard                                                          */
/* ------------------------------------------------------------------ */
function CoachCard({
  coach,
  onBook,
}: {
  coach: Coach;
  onBook: () => void;
}) {
  const [selectedDay, setSelectedDay] = useState<string | null>(
    coach.available_slots?.[0]?.day ?? null
  );

  const selectedSlot = coach.available_slots?.find((s) => s.day === selectedDay);

  return (
    <motion.div
      variants={fadeInUp}
      className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-6 hover:border-[#D4A532]/30 transition-all duration-300"
    >
      {/* Coach info */}
      <div className="flex items-center gap-4 mb-5">
        <div className="relative w-14 h-14 rounded-full overflow-hidden bg-[#1A1A1A] shrink-0">
          {coach.photo_url ? (
            <Image
              src={coach.photo_url}
              alt={coach.name}
              fill
              className="object-cover"
              sizes="56px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <User size={24} className="text-[#2A2A2A]" />
            </div>
          )}
        </div>
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-base font-semibold text-white">
            {coach.name}
          </h3>
          {coach.specialty && (
            <p className="text-xs text-[#D4A532] font-[family-name:var(--font-accent)] uppercase tracking-wider">
              {coach.specialty}
            </p>
          )}
        </div>
      </div>

      {coach.bio && (
        <p className="text-xs text-[#A0A0A0] font-[family-name:var(--font-body)] mb-5 line-clamp-3">
          {coach.bio}
        </p>
      )}

      {/* Day selector */}
      {coach.available_slots && coach.available_slots.length > 0 && (
        <div className="space-y-3 mb-5">
          <p className="text-xs text-[#666666] font-[family-name:var(--font-body)]">
            Creneaux disponibles
          </p>
          <div className="flex flex-wrap gap-2">
            {coach.available_slots.map((slot) => (
              <button
                key={slot.day}
                onClick={() => setSelectedDay(slot.day)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 font-[family-name:var(--font-body)]',
                  selectedDay === slot.day
                    ? 'bg-[#D4A532]/15 border-[#D4A532]/50 text-[#E8C547]'
                    : 'bg-[#1A1A1A] border-[#2A2A2A] text-[#A0A0A0] hover:border-[#3A3A3A]'
                )}
              >
                {slot.day}
              </button>
            ))}
          </div>

          {/* Time slots */}
          {selectedSlot && (
            <div className="flex flex-wrap gap-2">
              {selectedSlot.times.map((time) => (
                <span
                  key={time}
                  className="px-2.5 py-1 rounded-md text-[11px] bg-[#1A1A1A] border border-[#2A2A2A] text-[#A0A0A0] font-[family-name:var(--font-accent)]"
                >
                  {time}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <Button variant="secondary" size="md" className="w-full" onClick={onBook}>
        Reserver une session
      </Button>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function CoachingPage() {
  const [masterclasses, setMasterclasses] = useState<Masterclass[]>([]);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const supabase = createClient();

        const [mcRes, coachRes] = await Promise.all([
          supabase
            .from('masterclasses')
            .select('*')
            .gte('scheduled_at', new Date().toISOString())
            .order('scheduled_at', { ascending: true })
            .limit(6),
          supabase.from('coaches').select('*').order('name').limit(8),
        ]);

        if (mcRes.data) setMasterclasses(mcRes.data);
        if (coachRes.data) setCoaches(coachRes.data);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="space-y-16">
      {/* Header */}
      <motion.div variants={fadeInUp} initial="hidden" animate="visible">
        <h1 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl font-bold text-white">
          Coaching & Masterclass
        </h1>
        <p className="text-[#A0A0A0] text-sm font-[family-name:var(--font-body)] mt-2">
          Apprenez directement aupres des meilleurs experts.
        </p>
      </motion.div>

      {/* ===== Masterclasses ===== */}
      <section>
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          className="flex items-center gap-3 mb-6"
        >
          <div className="w-9 h-9 rounded-lg bg-[#D4A532]/10 flex items-center justify-center">
            <Video size={18} className="text-[#D4A532]" />
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
            Prochaines Masterclass
          </h2>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-5 space-y-4"
              >
                <Skeleton className="w-full aspect-video rounded-lg" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            ))}
          </div>
        ) : masterclasses.length > 0 ? (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {masterclasses.map((mc) => (
              <MasterclassCard key={mc.id} mc={mc} />
            ))}
          </motion.div>
        ) : (
          <div className="py-12 text-center bg-[#111111] border border-[#2A2A2A] rounded-xl">
            <Video size={32} className="mx-auto text-[#2A2A2A] mb-3" />
            <p className="text-[#666666] font-[family-name:var(--font-body)] text-sm">
              Aucune masterclass programmee pour le moment.
            </p>
            <p className="text-[#555555] font-[family-name:var(--font-body)] text-xs mt-1">
              Revenez bientot pour decouvrir les prochaines sessions.
            </p>
          </div>
        )}
      </section>

      {/* ===== Coaches ===== */}
      <section>
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          className="flex items-center gap-3 mb-6"
        >
          <div className="w-9 h-9 rounded-lg bg-[#D4A532]/10 flex items-center justify-center">
            <Star size={18} className="text-[#D4A532]" />
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
            Reserver un Coach
          </h2>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-6 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="w-14 h-14 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            ))}
          </div>
        ) : coaches.length > 0 ? (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {coaches.map((coach) => (
              <CoachCard
                key={coach.id}
                coach={coach}
                onBook={() => {
                  /* TODO: booking flow */
                }}
              />
            ))}
          </motion.div>
        ) : (
          <div className="py-12 text-center bg-[#111111] border border-[#2A2A2A] rounded-xl">
            <User size={32} className="mx-auto text-[#2A2A2A] mb-3" />
            <p className="text-[#666666] font-[family-name:var(--font-body)] text-sm">
              Aucun coach disponible pour le moment.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
