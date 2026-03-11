'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, CheckCircle2, GraduationCap } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { fadeInUp, staggerContainer } from '@/lib/animations/variants';
import { Skeleton, SkeletonCard } from '@/components/ui/Skeleton';
import FormationCardHorizontal from '@/components/formations/FormationCardHorizontal';
import type { Formation } from '@/types/formation';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface UserFormation {
  formation: Formation;
  progress: number;
  last_accessed: string;
}

type Tab = 'en-cours' | 'terminees';

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: 'en-cours', label: 'En cours', icon: <BookOpen size={16} /> },
  { key: 'terminees', label: 'Terminees', icon: <CheckCircle2 size={16} /> },
];

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function MesFormationsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('en-cours');
  const [formations, setFormations] = useState<UserFormation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUserFormations() {
      setLoading(true);
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setFormations([]);
          setLoading(false);
          return;
        }

        // Fetch user progress joined with formations
        const { data } = await supabase
          .from('user_progress')
          .select('progress, last_accessed, formation:formations(*)')
          .eq('user_id', user.id)
          .order('last_accessed', { ascending: false });

        if (data) {
          const mapped: UserFormation[] = data
            .filter((d: any) => d.formation)
            .map((d: any) => ({
              formation: d.formation as Formation,
              progress: d.progress ?? 0,
              last_accessed: d.last_accessed ?? '',
            }));
          setFormations(mapped);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    fetchUserFormations();
  }, []);

  const filteredFormations =
    activeTab === 'en-cours'
      ? formations.filter((f) => f.progress < 100)
      : formations.filter((f) => f.progress >= 100);

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div variants={fadeInUp} initial="hidden" animate="visible">
        <h1 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl font-bold text-white">
          Mes formations
        </h1>
        <p className="text-[#A0A0A0] text-sm font-[family-name:var(--font-body)] mt-2">
          Suivez votre progression et reprenez la ou vous vous etes arrete.
        </p>
      </motion.div>

      {/* Tabs */}
      <motion.div
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.1 }}
        className="flex items-center gap-1 p-1 bg-[#111111] rounded-xl border border-[#2A2A2A] w-fit"
      >
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 font-[family-name:var(--font-body)]',
              activeTab === tab.key
                ? 'bg-[#D4A532]/15 text-[#E8C547] border border-[#D4A532]/30'
                : 'text-[#A0A0A0] hover:text-white hover:bg-white/5 border border-transparent'
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </motion.div>

      {/* Content */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-4 flex gap-4"
            >
              <Skeleton className="w-56 h-32 rounded-lg shrink-0" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-2 w-full mt-4" />
                <Skeleton className="h-9 w-28 rounded-lg mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {filteredFormations.length > 0 ? (
              filteredFormations.map((uf) => (
                <motion.div key={uf.formation.id} variants={fadeInUp}>
                  <FormationCardHorizontal
                    formation={uf.formation}
                    progress={uf.progress}
                    onClick={() => router.push(`/formations/${uf.formation.slug}`)}
                    onResume={() => router.push(`/formations/${uf.formation.slug}/player`)}
                  />
                </motion.div>
              ))
            ) : (
              <motion.div
                variants={fadeInUp}
                className="flex flex-col items-center justify-center py-20 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-[#1A1A1A] flex items-center justify-center mb-4">
                  <GraduationCap size={28} className="text-[#666666]" />
                </div>
                <h3 className="text-white font-[family-name:var(--font-display)] text-lg mb-2">
                  {activeTab === 'en-cours'
                    ? 'Aucune formation en cours'
                    : 'Aucune formation terminee'}
                </h3>
                <p className="text-[#666666] font-[family-name:var(--font-body)] text-sm max-w-md">
                  {activeTab === 'en-cours'
                    ? 'Commencez une formation pour la retrouver ici.'
                    : 'Terminez vos formations en cours pour les voir apparaitre ici.'}
                </p>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {/* Stats */}
      {!loading && formations.length > 0 && (
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.3 }}
          className="grid grid-cols-2 sm:grid-cols-3 gap-4"
        >
          <div className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-5 text-center">
            <p className="text-2xl font-bold text-[#D4A532] font-[family-name:var(--font-display)]">
              {formations.length}
            </p>
            <p className="text-xs text-[#666666] mt-1 font-[family-name:var(--font-body)]">
              Total formations
            </p>
          </div>
          <div className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-5 text-center">
            <p className="text-2xl font-bold text-[#D4A532] font-[family-name:var(--font-display)]">
              {formations.filter((f) => f.progress < 100).length}
            </p>
            <p className="text-xs text-[#666666] mt-1 font-[family-name:var(--font-body)]">
              En cours
            </p>
          </div>
          <div className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-5 text-center">
            <p className="text-2xl font-bold text-[#D4A532] font-[family-name:var(--font-display)]">
              {formations.filter((f) => f.progress >= 100).length}
            </p>
            <p className="text-xs text-[#666666] mt-1 font-[family-name:var(--font-body)]">
              Terminees
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
