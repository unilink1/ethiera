'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, Clock, Eye } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { fadeInUp, staggerContainer, scaleIn } from '@/lib/animations/variants';
import { Badge } from '@/components/ui/Badge';
import { SkeletonCard } from '@/components/ui/Skeleton';
import type { Formation } from '@/types/formation';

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
/*  NouveauteCard with hover overlay                                   */
/* ------------------------------------------------------------------ */
function NouveauteCard({
  formation,
  onPreview,
  onClick,
}: {
  formation: Formation;
  onPreview: () => void;
  onClick: () => void;
}) {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <motion.article
      variants={fadeInUp}
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onClick={onClick}
      className={cn(
        'group relative cursor-pointer rounded-xl overflow-hidden',
        'bg-[#111111] border border-[#2A2A2A]',
        'hover:border-[#D4A532]/50 hover:shadow-[0_0_25px_rgba(212,165,50,0.15)]',
        'transition-[border-color,box-shadow] duration-300'
      )}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        {!imageLoaded && (
          <div className="absolute inset-0 bg-[#1A1A1A] animate-pulse" />
        )}
        {formation.image_url && (
          <motion.div
            className="absolute inset-0"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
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

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            whileHover={{ scale: 1.05 }}
            onClick={(e) => {
              e.stopPropagation();
              onPreview();
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D4A532] text-black font-semibold text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100 font-[family-name:var(--font-body)]"
          >
            <Eye size={16} />
            Apercu
          </motion.button>
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          {formation.duration_minutes && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/60 text-white backdrop-blur-sm">
              <Clock size={10} />
              {formatDuration(formation.duration_minutes)}
            </span>
          )}
          {formation.badge === 'nouveau' && (
            <Badge variant="new" className="text-[10px]">
              Nouveau
            </Badge>
          )}
          {formation.badge === 'premium' && (
            <Badge variant="premium" className="text-[10px]">
              Premium
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-2">
        {/* Category tag */}
        {formation.level && (
          <span className="inline-block text-[10px] font-[family-name:var(--font-accent)] uppercase tracking-widest text-[#D4A532]">
            {formation.level}
          </span>
        )}

        <h3 className="font-[family-name:var(--font-display)] text-base font-semibold text-white leading-snug line-clamp-2">
          {formation.title}
        </h3>

        {formation.description_short && (
          <p className="text-xs text-[#A0A0A0] line-clamp-2 leading-relaxed font-[family-name:var(--font-body)]">
            {formation.description_short}
          </p>
        )}
      </div>
    </motion.article>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function NouveautesPage() {
  const router = useRouter();
  const [newest, setNewest] = useState<Formation[]>([]);
  const [trending, setTrending] = useState<Formation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const supabase = createClient();

        const [newestRes, trendingRes] = await Promise.all([
          supabase
            .from('formations')
            .select('*')
            .eq('status', 'publie')
            .order('created_at', { ascending: false })
            .limit(9),
          supabase
            .from('formations')
            .select('*')
            .eq('status', 'publie')
            .order('rating_count', { ascending: false })
            .limit(9),
        ]);

        if (newestRes.data) setNewest(newestRes.data);
        if (trendingRes.data) setTrending(trendingRes.data);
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
          Nouveautes & Tendances
        </h1>
        <p className="text-[#A0A0A0] text-sm font-[family-name:var(--font-body)] mt-2">
          Decouvrez les dernieres formations et les plus populaires.
        </p>
      </motion.div>

      {/* ===== Newest ===== */}
      <section>
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          className="flex items-center gap-3 mb-6"
        >
          <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center">
            <Sparkles size={18} className="text-blue-400" />
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
            Dernieres sorties
          </h2>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : newest.length > 0 ? (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {newest.map((f) => (
              <NouveauteCard
                key={f.id}
                formation={f}
                onPreview={() => router.push(`/formations/${f.slug}`)}
                onClick={() => router.push(`/formations/${f.slug}`)}
              />
            ))}
          </motion.div>
        ) : (
          <div className="py-12 text-center bg-[#111111] border border-[#2A2A2A] rounded-xl">
            <p className="text-[#666666] font-[family-name:var(--font-body)] text-sm">
              Aucune nouvelle formation pour le moment.
            </p>
          </div>
        )}
      </section>

      {/* ===== Trending ===== */}
      <section>
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          className="flex items-center gap-3 mb-6"
        >
          <div className="w-9 h-9 rounded-lg bg-[#D4A532]/10 flex items-center justify-center">
            <TrendingUp size={18} className="text-[#D4A532]" />
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
            Tendances
          </h2>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : trending.length > 0 ? (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {trending.map((f) => (
              <NouveauteCard
                key={f.id}
                formation={f}
                onPreview={() => router.push(`/formations/${f.slug}`)}
                onClick={() => router.push(`/formations/${f.slug}`)}
              />
            ))}
          </motion.div>
        ) : (
          <div className="py-12 text-center bg-[#111111] border border-[#2A2A2A] rounded-xl">
            <p className="text-[#666666] font-[family-name:var(--font-body)] text-sm">
              Aucune formation tendance pour le moment.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
