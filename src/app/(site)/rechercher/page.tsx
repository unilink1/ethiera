'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  SlidersHorizontal,
  X,
  Clock,
  Star,
  Tag,
  BarChart3,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { fadeInUp, staggerContainer } from '@/lib/animations/variants';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { SkeletonCard } from '@/components/ui/Skeleton';
import FormationCard from '@/components/formations/FormationCard';
import type { Formation, FormationLevel } from '@/types/formation';

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */
const LEVELS: { value: FormationLevel; label: string }[] = [
  { value: 'debutant', label: 'Debutant' },
  { value: 'intermediaire', label: 'Intermediaire' },
  { value: 'avance', label: 'Avance' },
  { value: 'expert', label: 'Expert' },
];

const DURATION_RANGES = [
  { label: '< 1h', min: 0, max: 60 },
  { label: '1h - 3h', min: 60, max: 180 },
  { label: '3h - 6h', min: 180, max: 360 },
  { label: '6h+', min: 360, max: 99999 },
];

const RATING_OPTIONS = [
  { label: '4+', value: 4 },
  { label: '3+', value: 3 },
  { label: '2+', value: 2 },
];

/* ------------------------------------------------------------------ */
/*  FilterChip                                                         */
/* ------------------------------------------------------------------ */
function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        'px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 font-[family-name:var(--font-body)]',
        active
          ? 'bg-[#D4A532]/15 border-[#D4A532]/50 text-[#E8C547]'
          : 'bg-[#111111] border-[#2A2A2A] text-[#A0A0A0] hover:border-[#3A3A3A] hover:text-white'
      )}
    >
      {label}
    </motion.button>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function RecherchePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Formation[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<FormationLevel | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Fetch categories once
  useEffect(() => {
    async function fetchCategories() {
      const supabase = createClient();
      const { data } = await supabase.from('categories').select('id, name').order('name');
      if (data) setCategories(data);
    }
    fetchCategories();
  }, []);

  // Search with debounce
  const doSearch = useCallback(
    async (q: string) => {
      setLoading(true);
      try {
        const supabase = createClient();
        let builder = supabase
          .from('formations')
          .select('*')
          .eq('status', 'publie');

        if (q.trim()) {
          builder = builder.ilike('title', `%${q.trim()}%`);
        }
        if (selectedCategory) {
          builder = builder.eq('category_id', selectedCategory);
        }
        if (selectedLevel) {
          builder = builder.eq('level', selectedLevel);
        }
        if (selectedDuration !== null) {
          const range = DURATION_RANGES[selectedDuration];
          if (range) {
            builder = builder.gte('duration_minutes', range.min).lte('duration_minutes', range.max);
          }
        }
        if (selectedRating !== null) {
          builder = builder.gte('rating_avg', selectedRating);
        }

        builder = builder.order('sort_order', { ascending: true }).limit(30);

        const { data } = await builder;
        if (data) setResults(data);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    },
    [selectedCategory, selectedLevel, selectedDuration, selectedRating]
  );

  // Debounce query changes
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      doSearch(query);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, doSearch]);

  // Re-search when filters change
  useEffect(() => {
    doSearch(query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, selectedLevel, selectedDuration, selectedRating]);

  const activeFilterCount = [selectedCategory, selectedLevel, selectedDuration, selectedRating].filter(
    (v) => v !== null
  ).length;

  function clearFilters() {
    setSelectedCategory(null);
    setSelectedLevel(null);
    setSelectedDuration(null);
    setSelectedRating(null);
  }

  return (
    <div className="space-y-8">
      {/* ===== Search Bar ===== */}
      <motion.div variants={fadeInUp} initial="hidden" animate="visible">
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-[#666666]" size={20} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une formation, un sujet, un coach..."
            className="w-full h-14 pl-14 pr-14 rounded-2xl bg-[#111111] border border-[#2A2A2A] text-white placeholder:text-[#555555] font-[family-name:var(--font-body)] text-base focus:outline-none focus:border-[#D4A532] focus:ring-1 focus:ring-[#D4A532]/30 transition-all duration-200"
          />
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              'absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-colors',
              showFilters || activeFilterCount > 0
                ? 'bg-[#D4A532]/15 text-[#D4A532]'
                : 'text-[#666666] hover:text-[#A0A0A0]'
            )}
          >
            <SlidersHorizontal size={20} />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#D4A532] text-[#0A0A0A] text-[10px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </motion.div>

      {/* ===== Filters Panel ===== */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-6 space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <h3 className="text-white font-semibold font-[family-name:var(--font-display)]">
                  Filtres
                </h3>
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearFilters}
                    className="flex items-center gap-1 text-xs text-[#D4A532] hover:text-[#E8C547] transition-colors font-[family-name:var(--font-body)]"
                  >
                    <X size={14} />
                    Reinitialiser
                  </button>
                )}
              </div>

              {/* Categories */}
              {categories.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Tag size={14} className="text-[#D4A532]" />
                    <span className="text-sm text-[#A0A0A0] font-[family-name:var(--font-body)]">
                      Categorie
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                      <FilterChip
                        key={cat.id}
                        label={cat.name}
                        active={selectedCategory === cat.id}
                        onClick={() =>
                          setSelectedCategory(selectedCategory === cat.id ? null : cat.id)
                        }
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Level */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <BarChart3 size={14} className="text-[#D4A532]" />
                  <span className="text-sm text-[#A0A0A0] font-[family-name:var(--font-body)]">
                    Niveau
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {LEVELS.map((lvl) => (
                    <FilterChip
                      key={lvl.value}
                      label={lvl.label}
                      active={selectedLevel === lvl.value}
                      onClick={() =>
                        setSelectedLevel(selectedLevel === lvl.value ? null : lvl.value)
                      }
                    />
                  ))}
                </div>
              </div>

              {/* Duration */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Clock size={14} className="text-[#D4A532]" />
                  <span className="text-sm text-[#A0A0A0] font-[family-name:var(--font-body)]">
                    Duree
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {DURATION_RANGES.map((d, i) => (
                    <FilterChip
                      key={i}
                      label={d.label}
                      active={selectedDuration === i}
                      onClick={() =>
                        setSelectedDuration(selectedDuration === i ? null : i)
                      }
                    />
                  ))}
                </div>
              </div>

              {/* Rating */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Star size={14} className="text-[#D4A532]" />
                  <span className="text-sm text-[#A0A0A0] font-[family-name:var(--font-body)]">
                    Note minimum
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {RATING_OPTIONS.map((r) => (
                    <FilterChip
                      key={r.value}
                      label={`${r.label} etoiles`}
                      active={selectedRating === r.value}
                      onClick={() =>
                        setSelectedRating(selectedRating === r.value ? null : r.value)
                      }
                    />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== Active filter badges ===== */}
      {activeFilterCount > 0 && !showFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#666666] font-[family-name:var(--font-body)]">
            Filtres actifs :
          </span>
          {selectedCategory && (
            <Badge variant="premium" className="cursor-pointer" onClick={() => setSelectedCategory(null)}>
              {categories.find((c) => c.id === selectedCategory)?.name ?? 'Categorie'}
              <X size={12} className="ml-1" />
            </Badge>
          )}
          {selectedLevel && (
            <Badge variant="premium" className="cursor-pointer" onClick={() => setSelectedLevel(null)}>
              {LEVELS.find((l) => l.value === selectedLevel)?.label}
              <X size={12} className="ml-1" />
            </Badge>
          )}
          {selectedDuration !== null && (
            <Badge variant="premium" className="cursor-pointer" onClick={() => setSelectedDuration(null)}>
              {DURATION_RANGES[selectedDuration]?.label}
              <X size={12} className="ml-1" />
            </Badge>
          )}
          {selectedRating !== null && (
            <Badge variant="premium" className="cursor-pointer" onClick={() => setSelectedRating(null)}>
              {selectedRating}+ etoiles
              <X size={12} className="ml-1" />
            </Badge>
          )}
        </div>
      )}

      {/* ===== Results ===== */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : results.length > 0 ? (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {results.map((formation) => (
            <motion.div key={formation.id} variants={fadeInUp}>
              <FormationCard
                formation={formation}
                onClick={() => router.push(`/formations/${formation.slug}`)}
              />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="w-16 h-16 rounded-full bg-[#1A1A1A] flex items-center justify-center mb-4">
            <Search size={24} className="text-[#666666]" />
          </div>
          <h3 className="text-white font-[family-name:var(--font-display)] text-lg mb-2">
            Aucun resultat
          </h3>
          <p className="text-[#666666] font-[family-name:var(--font-body)] text-sm max-w-md">
            Essayez de modifier vos filtres ou votre recherche pour trouver ce
            que vous cherchez.
          </p>
          {activeFilterCount > 0 && (
            <Button variant="secondary" className="mt-6" onClick={clearFilters}>
              Reinitialiser les filtres
            </Button>
          )}
        </motion.div>
      )}

      {/* Result count */}
      {!loading && results.length > 0 && (
        <p className="text-xs text-[#666666] font-[family-name:var(--font-body)] text-center">
          {results.length} formation{results.length > 1 ? 's' : ''} trouvee{results.length > 1 ? 's' : ''}
        </p>
      )}
    </div>
  );
}
