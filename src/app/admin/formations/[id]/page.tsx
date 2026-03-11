'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { MediaUploader } from '@/components/admin/MediaUploader';
import type { Formation, Chapter, FormationLevel, FormationBadge, FormationStatus } from '@/types/formation';
import {
  ArrowLeft,
  Save,
  Send,
  GripVertical,
  Plus,
  Trash2,
  Loader2,
} from 'lucide-react';

const formationSchema = z.object({
  title: z.string().min(1, 'Le titre est requis'),
  slug: z.string().min(1, 'Le slug est requis'),
  description_short: z.string().nullable(),
  description_long: z.string().nullable(),
  category_id: z.string().nullable(),
  level: z.enum(['debutant', 'intermediaire', 'avance', 'expert']).nullable(),
  badge: z.enum(['premium', 'gratuit', 'nouveau']).nullable(),
  status: z.enum(['brouillon', 'publie', 'archive']),
  price_individual: z.number().nullable(),
  is_featured: z.boolean(),
  tags: z.string().nullable(),
});

type FormationFormData = z.infer<typeof formationSchema>;

interface CategoryOption {
  id: string;
  name: string;
}

export default function FormationEditorPage() {
  const params = useParams();
  const router = useRouter();
  const isNew = params.id === 'new';
  const formationId = isNew ? null : (params.id as string);

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormationFormData>({
    resolver: zodResolver(formationSchema),
    defaultValues: {
      title: '',
      slug: '',
      description_short: null,
      description_long: null,
      category_id: null,
      level: null,
      badge: null,
      status: 'brouillon',
      price_individual: null,
      is_featured: false,
      tags: null,
    },
  });

  const watchTitle = watch('title');

  // Auto-generate slug from title
  useEffect(() => {
    if (isNew && watchTitle) {
      const slug = watchTitle
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setValue('slug', slug);
    }
  }, [watchTitle, isNew, setValue]);

  // Fetch data
  useEffect(() => {
    async function fetchData() {
      const supabase = createClient();

      // Fetch categories
      const { data: cats } = await supabase.from('categories').select('id, name').order('name');
      setCategories((cats ?? []) as CategoryOption[]);

      // Fetch formation if editing
      if (formationId) {
        const [formationRes, chaptersRes] = await Promise.all([
          supabase.from('formations').select('*').eq('id', formationId).single(),
          supabase.from('chapters').select('*').eq('formation_id', formationId).order('sort_order'),
        ]);

        if (formationRes.data) {
          const f = formationRes.data as Formation;
          reset({
            title: f.title,
            slug: f.slug,
            description_short: f.description_short,
            description_long: f.description_long,
            category_id: f.category_id,
            level: f.level,
            badge: f.badge,
            status: f.status,
            price_individual: f.price_individual,
            is_featured: f.is_featured,
            tags: f.tags ? f.tags.join(', ') : null,
          });
          setImageUrl(f.image_url);
        }

        setChapters((chaptersRes.data ?? []) as Chapter[]);
        setLoading(false);
      }
    }

    fetchData();
  }, [formationId, isNew, reset]);

  const onSubmit = async (data: FormationFormData) => {
    setSaving(true);
    const supabase = createClient();

    const payload = {
      title: data.title,
      slug: data.slug,
      description_short: data.description_short || null,
      description_long: data.description_long || null,
      image_url: imageUrl,
      category_id: data.category_id || null,
      level: data.level || null,
      badge: data.badge || null,
      status: data.status,
      price_individual: data.price_individual,
      is_featured: data.is_featured,
      tags: data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : null,
    };

    if (isNew) {
      const { data: newFormation, error } = await supabase
        .from('formations')
        .insert(payload)
        .select()
        .single();

      if (!error && newFormation) {
        router.replace(`/admin/formations/${newFormation.id}`);
      }
    } else {
      await supabase.from('formations').update(payload).eq('id', formationId);
    }

    setSaving(false);
  };

  const handlePublish = async () => {
    setValue('status', 'publie');
    await handleSubmit(onSubmit)();
  };

  const handleImageSelect = async (file: File) => {
    const supabase = createClient();
    const ext = file.name.split('.').pop();
    const path = `formations/${Date.now()}.${ext}`;

    const { error } = await supabase.storage.from('media').upload(path, file);
    if (!error) {
      const { data: urlData } = supabase.storage.from('media').getPublicUrl(path);
      setImageUrl(urlData.publicUrl);
    }
  };

  const addChapter = async () => {
    if (!formationId) return;
    const supabase = createClient();
    const { data } = await supabase
      .from('chapters')
      .insert({
        formation_id: formationId,
        title: `Chapitre ${chapters.length + 1}`,
        sort_order: chapters.length,
        documents: [],
      })
      .select()
      .single();

    if (data) {
      setChapters((prev) => [...prev, data as Chapter]);
    }
  };

  const removeChapter = async (chapterId: string) => {
    if (!confirm('Supprimer ce chapitre ?')) return;
    const supabase = createClient();
    await supabase.from('chapters').delete().eq('id', chapterId);
    setChapters((prev) => prev.filter((c) => c.id !== chapterId));
  };

  const updateChapter = async (chapterId: string, field: string, value: string) => {
    const supabase = createClient();
    await supabase.from('chapters').update({ [field]: value }).eq('id', chapterId);
    setChapters((prev) =>
      prev.map((c) => (c.id === chapterId ? { ...c, [field]: value } : c)),
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-[#D4A532]" />
      </div>
    );
  }

  const inputClass = cn(
    'w-full h-10 px-4 rounded-lg text-sm',
    'bg-[#0A0A0A] border border-[#2A2A2A] text-white placeholder:text-[#555555]',
    'focus:outline-none focus:border-[#D4A532] focus:ring-1 focus:ring-[#D4A532]/30',
  );

  const labelClass = 'text-sm font-medium text-[#A0A0A0] mb-1.5 block';

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.push('/admin/formations')}
          className="p-2 rounded-lg border border-[#2A2A2A] text-[#A0A0A0] hover:text-white hover:border-[#3A3A3A] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white">
            {isNew ? 'Nouvelle formation' : 'Modifier la formation'}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSubmit(onSubmit)}
            disabled={saving}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium',
              'border border-[#2A2A2A] text-[#A0A0A0]',
              'hover:border-[#D4A532]/40 hover:text-white transition-colors',
              'disabled:opacity-50',
            )}
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Enregistrer
          </button>
          <button
            onClick={handlePublish}
            disabled={saving}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium',
              'bg-gradient-to-r from-[#D4A532] to-[#E8C547] text-[#0A0A0A]',
              'hover:shadow-[0_0_20px_rgba(212,165,50,0.3)] transition-shadow',
              'disabled:opacity-50',
            )}
          >
            <Send className="w-4 h-4" />
            Publier
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Main info */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-6 space-y-5"
        >
          <h2 className="text-sm font-semibold text-white uppercase tracking-wide">
            Informations generales
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Titre *</label>
              <input {...register('title')} placeholder="Titre de la formation" className={inputClass} />
              {errors.title && <p className="text-xs text-red-400 mt-1">{errors.title.message}</p>}
            </div>
            <div>
              <label className={labelClass}>Slug *</label>
              <input {...register('slug')} placeholder="slug-de-la-formation" className={inputClass} />
              {errors.slug && <p className="text-xs text-red-400 mt-1">{errors.slug.message}</p>}
            </div>
          </div>

          <div>
            <label className={labelClass}>Description courte</label>
            <input
              {...register('description_short')}
              placeholder="Resume en une ligne"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Description longue</label>
            <textarea
              {...register('description_long')}
              placeholder="Description detaillee de la formation..."
              rows={5}
              className={cn(inputClass, 'h-auto min-h-[120px] py-3 resize-y')}
            />
          </div>

          <div>
            <label className={labelClass}>Image</label>
            <MediaUploader
              accept="image/*"
              maxSizeMB={5}
              preview={imageUrl}
              onFileSelect={handleImageSelect}
              onRemove={() => setImageUrl(null)}
            />
          </div>
        </motion.div>

        {/* Settings */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-6 space-y-5"
        >
          <h2 className="text-sm font-semibold text-white uppercase tracking-wide">
            Parametres
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className={labelClass}>Categorie</label>
              <select {...register('category_id')} className={inputClass}>
                <option value="">Aucune</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Niveau</label>
              <select {...register('level')} className={inputClass}>
                <option value="">Non defini</option>
                <option value="debutant">Debutant</option>
                <option value="intermediaire">Intermediaire</option>
                <option value="avance">Avance</option>
                <option value="expert">Expert</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Badge</label>
              <select {...register('badge')} className={inputClass}>
                <option value="">Aucun</option>
                <option value="premium">Premium</option>
                <option value="gratuit">Gratuit</option>
                <option value="nouveau">Nouveau</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Statut</label>
              <select {...register('status')} className={inputClass}>
                <option value="brouillon">Brouillon</option>
                <option value="publie">Publie</option>
                <option value="archive">Archive</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Prix individuel (EUR)</label>
              <input
                type="number"
                {...register('price_individual', { valueAsNumber: true })}
                placeholder="0"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Tags (separes par des virgules)</label>
              <input
                {...register('tags')}
                placeholder="trading, crypto, defi"
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="is_featured"
              {...register('is_featured')}
              className="w-4 h-4 rounded border-[#2A2A2A] bg-[#0A0A0A] text-[#D4A532] focus:ring-[#D4A532]/30"
            />
            <label htmlFor="is_featured" className="text-sm text-[#A0A0A0]">
              Formation mise en avant
            </label>
          </div>
        </motion.div>

        {/* Chapters */}
        {!isNew && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white uppercase tracking-wide">
                Chapitres ({chapters.length})
              </h2>
              <button
                type="button"
                onClick={addChapter}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium',
                  'border border-[#D4A532]/40 text-[#D4A532]',
                  'hover:bg-[#D4A532]/10 transition-colors',
                )}
              >
                <Plus className="w-3.5 h-3.5" />
                Ajouter
              </button>
            </div>

            {chapters.length === 0 ? (
              <p className="text-sm text-[#666666] text-center py-8">
                Aucun chapitre. Cliquez sur &quot;Ajouter&quot; pour creer le premier.
              </p>
            ) : (
              <div className="space-y-2">
                {chapters.map((chapter, idx) => (
                  <div
                    key={chapter.id}
                    className="flex items-start gap-3 p-4 bg-[#0A0A0A] border border-[#1A1A1A] rounded-lg group"
                  >
                    <div className="flex items-center gap-2 pt-2 text-[#666666] shrink-0">
                      <GripVertical className="w-4 h-4 cursor-grab" />
                      <span className="text-xs font-mono w-5 text-center">{idx + 1}</span>
                    </div>
                    <div className="flex-1 space-y-3">
                      <input
                        type="text"
                        defaultValue={chapter.title}
                        onBlur={(e) => updateChapter(chapter.id, 'title', e.target.value)}
                        className={cn(inputClass, 'bg-[#111111]')}
                        placeholder="Titre du chapitre"
                      />
                      <input
                        type="text"
                        defaultValue={chapter.video_url ?? ''}
                        onBlur={(e) => updateChapter(chapter.id, 'video_url', e.target.value)}
                        className={cn(inputClass, 'bg-[#111111]')}
                        placeholder="URL de la video"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeChapter(chapter.id)}
                      className="p-2 rounded-lg text-[#666666] hover:text-red-400 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </form>
    </div>
  );
}
