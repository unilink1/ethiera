'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Layers } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { fadeInUp, staggerContainer, scaleIn } from '@/lib/animations/variants';
import { Button } from '@/components/ui/Button';
import { SkeletonCard, Skeleton } from '@/components/ui/Skeleton';
import FormationCard from '@/components/formations/FormationCard';
import type { Formation } from '@/types/formation';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface Category {
  id: string;
  name: string;
  description?: string | null;
  formations: Formation[];
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function CategoriesPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const supabase = createClient();

        // Fetch categories
        const { data: cats } = await supabase
          .from('categories')
          .select('id, name, description')
          .order('name');

        if (!cats || cats.length === 0) {
          setLoading(false);
          return;
        }

        // Fetch formations for all categories
        const { data: formations } = await supabase
          .from('formations')
          .select('*')
          .eq('status', 'publie')
          .in(
            'category_id',
            cats.map((c) => c.id)
          )
          .order('sort_order', { ascending: true });

        const formationsByCategory: Record<string, Formation[]> = {};
        (formations ?? []).forEach((f: Formation) => {
          if (f.category_id) {
            if (!formationsByCategory[f.category_id]) {
              formationsByCategory[f.category_id] = [];
            }
            formationsByCategory[f.category_id].push(f);
          }
        });

        const enriched: Category[] = cats.map((cat) => ({
          ...cat,
          formations: formationsByCategory[cat.id] ?? [],
        }));

        setCategories(enriched);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    fetchCategories();
  }, []);

  return (
    <div className="space-y-16">
      {/* Header */}
      <motion.div variants={fadeInUp} initial="hidden" animate="visible">
        <h1 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl font-bold text-white">
          Categories
        </h1>
        <p className="text-[#A0A0A0] text-sm font-[family-name:var(--font-body)] mt-2">
          Explorez nos formations organisees par domaine d&apos;expertise.
        </p>
      </motion.div>

      {/* Loading */}
      {loading && (
        <div className="space-y-16">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-6">
              <Skeleton className="h-8 w-48" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, j) => (
                  <SkeletonCard key={j} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Categories */}
      {!loading && categories.length > 0 && (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="space-y-16"
        >
          {categories.map((category) => (
            <motion.section key={category.id} variants={fadeInUp}>
              {/* Category header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#D4A532]/10 flex items-center justify-center">
                    <Layers size={20} className="text-[#D4A532]" />
                  </div>
                  <div>
                    <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#D4A532]">
                      {category.name}
                    </h2>
                    {category.description && (
                      <p className="text-xs text-[#666666] font-[family-name:var(--font-body)]">
                        {category.description}
                      </p>
                    )}
                  </div>
                  <span className="ml-2 px-2 py-0.5 rounded-full bg-[#1A1A1A] text-[10px] text-[#666666] font-[family-name:var(--font-accent)]">
                    {category.formations.length} formation
                    {category.formations.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<ChevronRight size={16} />}
                  iconPosition="right"
                  onClick={() =>
                    router.push(`/rechercher?category=${category.id}`)
                  }
                >
                  Voir tout
                </Button>
              </div>

              {/* Formations grid */}
              {category.formations.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {category.formations.slice(0, 6).map((formation) => (
                    <FormationCard
                      key={formation.id}
                      formation={formation}
                      categoryName={category.name}
                      onClick={() =>
                        router.push(`/formations/${formation.slug}`)
                      }
                    />
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center bg-[#111111] border border-[#2A2A2A] rounded-xl">
                  <p className="text-[#666666] text-sm font-[family-name:var(--font-body)]">
                    Aucune formation dans cette categorie pour le moment.
                  </p>
                </div>
              )}
            </motion.section>
          ))}
        </motion.div>
      )}

      {/* Empty */}
      {!loading && categories.length === 0 && (
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center justify-center py-24 text-center"
        >
          <div className="w-16 h-16 rounded-full bg-[#1A1A1A] flex items-center justify-center mb-4">
            <Layers size={28} className="text-[#666666]" />
          </div>
          <h3 className="text-white font-[family-name:var(--font-display)] text-lg mb-2">
            Aucune categorie disponible
          </h3>
          <p className="text-[#666666] font-[family-name:var(--font-body)] text-sm">
            Les categories seront bientot ajoutees.
          </p>
        </motion.div>
      )}
    </div>
  );
}
