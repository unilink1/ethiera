'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Search, ChevronRight, Award, BookOpen, Crown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { fadeInUp, fadeIn, staggerContainer, scaleIn } from '@/lib/animations/variants';
import { Button } from '@/components/ui/Button';
import { SkeletonCard } from '@/components/ui/Skeleton';
import FormationCarousel from '@/components/formations/FormationCarousel';
import FormationCard from '@/components/formations/FormationCard';
import type { Formation } from '@/types/formation';

/* ------------------------------------------------------------------ */
/*  Scroll‑reveal wrapper                                              */
/* ------------------------------------------------------------------ */
function ScrollReveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <motion.div
      ref={ref}
      variants={fadeInUp}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Expertise Level Card                                               */
/* ------------------------------------------------------------------ */
function ExpertiseCard({
  icon,
  title,
  count,
  delay,
}: {
  icon: React.ReactNode;
  title: string;
  count: number;
  delay: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <motion.div
      ref={ref}
      variants={scaleIn}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      transition={{ delay }}
      className="flex flex-col items-center gap-4"
    >
      {/* Circle */}
      <div className="relative w-28 h-28 rounded-full border-2 border-[#D4A532] flex items-center justify-center bg-[#111111]">
        <div className="absolute inset-0 rounded-full bg-[#D4A532]/5" />
        <div className="text-[#D4A532]">{icon}</div>
      </div>
      <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
        {title}
      </h3>
      <p className="text-sm text-[#A0A0A0] font-[family-name:var(--font-body)]">
        {count} formations
      </p>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Home Page                                                          */
/* ------------------------------------------------------------------ */
export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredFormations, setFeaturedFormations] = useState<Formation[]>([]);
  const [recommendedFormations, setRecommendedFormations] = useState<Formation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const supabase = createClient();

        const [featuredRes, recommendedRes] = await Promise.all([
          supabase
            .from('formations')
            .select('*')
            .eq('is_featured', true)
            .eq('status', 'publie')
            .order('sort_order', { ascending: true })
            .limit(12),
          supabase
            .from('formations')
            .select('*')
            .eq('status', 'publie')
            .order('rating_avg', { ascending: false })
            .limit(8),
        ]);

        if (featuredRes.data) setFeaturedFormations(featuredRes.data);
        if (recommendedRes.data) setRecommendedFormations(recommendedRes.data);
      } catch {
        // Silently handle – skeletons will show
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/rechercher?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  }

  return (
    <div className="space-y-24">
      {/* ============================================================ */}
      {/*  HERO                                                        */}
      {/* ============================================================ */}
      <section className="relative -mx-4 -mt-6 sm:-mx-6 lg:-mx-8 lg:-mt-8 min-h-[85vh] flex items-center justify-center overflow-hidden">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A] via-[#111111] to-[#0A0A0A]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(212,165,50,0.08)_0%,transparent_70%)]" />
        {/* Subtle animated gold ring */}
        <motion.div
          className="absolute w-[600px] h-[600px] rounded-full border border-[#D4A532]/10"
          animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.1, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        />

        <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-4xl mx-auto">
          <motion.h1
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="font-[family-name:var(--font-display)] text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-bold tracking-tight"
          >
            <span className="bg-gradient-to-r from-[#D4A532] via-[#E8C547] to-[#D4A532] bg-clip-text text-transparent">
              ETHIERA
            </span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.2 }}
            className="mt-6 text-lg sm:text-xl text-[#A0A0A0] max-w-2xl font-[family-name:var(--font-body)] leading-relaxed"
          >
            La plateforme premium de formation. Developpez votre expertise avec
            les meilleurs contenus, coaches et masterclass.
          </motion.p>

          {/* Search bar – glassmorphism */}
          <motion.form
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.4 }}
            onSubmit={handleSearch}
            className="mt-10 w-full max-w-xl"
          >
            <div className="relative group">
              <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-[#D4A532]/30 via-[#E8C547]/20 to-[#D4A532]/30 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-500 blur-sm" />
              <div className="relative flex items-center bg-white/5 backdrop-blur-xl border border-[#2A2A2A] rounded-2xl overflow-hidden group-focus-within:border-[#D4A532]/50 transition-colors duration-300">
                <Search className="ml-5 text-[#666666] shrink-0" size={20} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher une formation, un sujet..."
                  className="flex-1 bg-transparent px-4 py-4 text-white placeholder:text-[#555555] outline-none font-[family-name:var(--font-body)] text-sm"
                />
                <button
                  type="submit"
                  className="mr-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4A532] to-[#E8C547] text-[#0A0A0A] font-semibold text-sm font-[family-name:var(--font-body)] hover:shadow-[0_0_20px_rgba(212,165,50,0.4)] transition-shadow"
                >
                  Rechercher
                </button>
              </div>
            </div>
          </motion.form>

          {/* CTA */}
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.6 }}
            className="mt-8"
          >
            <Button
              size="lg"
              icon={<ChevronRight size={18} />}
              iconPosition="right"
              onClick={() => router.push('/rechercher')}
            >
              Explorer les formations
            </Button>
          </motion.div>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  EXPERTISE LEVELS                                            */}
      {/* ============================================================ */}
      <ScrollReveal>
        <section className="max-w-4xl mx-auto text-center">
          <h2 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl font-bold text-white mb-4">
            Niveaux d&apos;expertise
          </h2>
          <p className="text-[#A0A0A0] font-[family-name:var(--font-body)] mb-12 max-w-lg mx-auto">
            Progressez a votre rythme a travers trois niveaux de maitrise
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
            <ExpertiseCard
              icon={<BookOpen size={36} />}
              title="Debutant"
              count={3}
              delay={0}
            />
            <ExpertiseCard
              icon={<Award size={36} />}
              title="Expert"
              count={10}
              delay={0.15}
            />
            <ExpertiseCard
              icon={<Crown size={36} />}
              title="Mentor"
              count={50}
              delay={0.3}
            />
          </div>
        </section>
      </ScrollReveal>

      {/* ============================================================ */}
      {/*  FEATURED FORMATIONS CAROUSEL                                */}
      {/* ============================================================ */}
      <ScrollReveal>
        <section>
          {loading ? (
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-xl md:text-2xl font-bold text-white mb-6">
                Formations en vedette
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            </div>
          ) : featuredFormations.length > 0 ? (
            <FormationCarousel
              title="Formations en vedette"
              formations={featuredFormations}
              onCardClick={(f) => router.push(`/formations/${f.slug}`)}
            />
          ) : (
            <div className="text-center py-12">
              <p className="text-[#666666] font-[family-name:var(--font-body)]">
                Aucune formation en vedette pour le moment.
              </p>
            </div>
          )}
        </section>
      </ScrollReveal>

      {/* ============================================================ */}
      {/*  POUR VOUS – RECOMMENDATIONS                                 */}
      {/* ============================================================ */}
      <ScrollReveal>
        <section>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-xl md:text-2xl font-bold text-white">
                Pour vous
              </h2>
              <p className="text-sm text-[#666666] mt-1 font-[family-name:var(--font-body)]">
                Recommandations personnalisees
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              icon={<ChevronRight size={16} />}
              iconPosition="right"
              onClick={() => router.push('/rechercher')}
            >
              Voir tout
            </Button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : recommendedFormations.length > 0 ? (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {recommendedFormations.map((formation) => (
                <motion.div key={formation.id} variants={fadeInUp}>
                  <FormationCard
                    formation={formation}
                    onClick={() => router.push(`/formations/${formation.slug}`)}
                  />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-12 bg-[#111111] border border-[#2A2A2A] rounded-xl">
              <p className="text-[#666666] font-[family-name:var(--font-body)]">
                Commencez a explorer pour recevoir des recommandations.
              </p>
              <Button
                variant="secondary"
                className="mt-4"
                onClick={() => router.push('/rechercher')}
              >
                Decouvrir
              </Button>
            </div>
          )}
        </section>
      </ScrollReveal>
    </div>
  );
}
