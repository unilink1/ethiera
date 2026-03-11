'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { MediaUploader } from '@/components/admin/MediaUploader';
import type { ScreensaverImage } from '@/types/screensaver';
import {
  GripVertical,
  Eye,
  EyeOff,
  Trash2,
  Plus,
  Clock,
  Monitor,
  Save,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';

export default function ScreensaverPage() {
  const [images, setImages] = useState<ScreensaverImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showUploader, setShowUploader] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(300); // 5 min default

  useEffect(() => {
    async function fetchData() {
      const supabase = createClient();
      const { data } = await supabase
        .from('screensaver_images')
        .select('*')
        .order('sort_order');

      setImages((data ?? []) as ScreensaverImage[]);
      setLoading(false);
    }
    fetchData();
  }, []);

  const toggleActive = async (id: string, active: boolean) => {
    const supabase = createClient();
    await supabase.from('screensaver_images').update({ active: !active }).eq('id', id);
    setImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, active: !active } : img)),
    );
  };

  const deleteImage = async (id: string) => {
    if (!confirm('Supprimer cette image du mode veille ?')) return;
    const supabase = createClient();
    await supabase.from('screensaver_images').delete().eq('id', id);
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleUpload = async (file: File) => {
    setSaving(true);
    const supabase = createClient();
    const ext = file.name.split('.').pop();
    const path = `screensaver/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage.from('media').upload(path, file);
    if (uploadError) {
      setSaving(false);
      return;
    }

    const { data: urlData } = supabase.storage.from('media').getPublicUrl(path);

    const { data: newImage } = await supabase
      .from('screensaver_images')
      .insert({
        image_url: urlData.publicUrl,
        sort_order: images.length,
        active: true,
        type: file.type.startsWith('video/') ? 'video' : 'image',
        duration_seconds: timerSeconds,
      })
      .select()
      .single();

    if (newImage) {
      setImages((prev) => [...prev, newImage as ScreensaverImage]);
    }

    setShowUploader(false);
    setSaving(false);
  };

  const saveOrder = async () => {
    setSaving(true);
    const supabase = createClient();
    await Promise.all(
      images.map((img, idx) =>
        supabase.from('screensaver_images').update({ sort_order: idx }).eq('id', img.id),
      ),
    );
    setSaving(false);
  };

  const moveImage = (fromIndex: number, direction: 'up' | 'down') => {
    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= images.length) return;
    const newImages = [...images];
    [newImages[fromIndex], newImages[toIndex]] = [newImages[toIndex], newImages[fromIndex]];
    setImages(newImages);
  };

  const activeCount = images.filter((img) => img.active).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Mode veille</h1>
          <p className="text-sm text-[#A0A0A0] mt-1">
            {images.length} image{images.length > 1 ? 's' : ''} — {activeCount} active{activeCount > 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={saveOrder}
            disabled={saving}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium',
              'border border-[#2A2A2A] text-[#A0A0A0]',
              'hover:border-[#D4A532]/40 hover:text-white transition-colors',
              'disabled:opacity-50',
            )}
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Sauvegarder l&apos;ordre
          </button>
          <button
            onClick={() => setShowUploader(!showUploader)}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium',
              'bg-gradient-to-r from-[#D4A532] to-[#E8C547] text-[#0A0A0A]',
              'hover:shadow-[0_0_20px_rgba(212,165,50,0.3)] transition-shadow',
            )}
          >
            <Plus className="w-4 h-4" />
            Ajouter
          </button>
        </div>
      </div>

      {/* Timer config */}
      <div className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-5">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-[#D4A532]/10 text-[#D4A532]">
            <Clock className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-white">Delai d&apos;inactivite</p>
            <p className="text-xs text-[#666666]">
              Temps avant l&apos;activation du mode veille
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={30}
              max={3600}
              step={30}
              value={timerSeconds}
              onChange={(e) => setTimerSeconds(Number(e.target.value))}
              className={cn(
                'w-24 h-10 px-3 rounded-lg text-sm text-center',
                'bg-[#0A0A0A] border border-[#2A2A2A] text-white',
                'focus:outline-none focus:border-[#D4A532] focus:ring-1 focus:ring-[#D4A532]/30',
              )}
            />
            <span className="text-xs text-[#A0A0A0]">secondes</span>
          </div>
        </div>
      </div>

      {/* Uploader */}
      <AnimatePresence>
        {showUploader && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-5">
              <MediaUploader
                accept="image/*,video/*"
                maxSizeMB={20}
                onFileSelect={handleUpload}
                uploading={saving}
                label="Glissez une image ou video pour le mode veille"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Image grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-[#666666]">Chargement...</div>
      ) : images.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-[#666666]">
          <Monitor className="w-12 h-12 mb-4 text-[#2A2A2A]" />
          <p className="text-sm">Aucune image configuree</p>
          <p className="text-xs mt-1">Ajoutez des images pour le mode veille</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((img, idx) => (
            <motion.div
              key={img.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={cn(
                'bg-[#111111] border rounded-xl overflow-hidden group',
                img.active ? 'border-[#2A2A2A]' : 'border-[#1A1A1A] opacity-60',
              )}
            >
              {/* Image preview */}
              <div className="relative aspect-video bg-[#0A0A0A]">
                {img.type === 'video' ? (
                  <div className="flex items-center justify-center h-full">
                    <ImageIcon className="w-10 h-10 text-[#2A2A2A]" />
                  </div>
                ) : (
                  <img
                    src={img.image_url}
                    alt={img.title ?? 'Screensaver'}
                    className="w-full h-full object-cover"
                  />
                )}

                {/* Overlay controls */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={() => moveImage(idx, 'up')}
                    disabled={idx === 0}
                    className="p-2 rounded-lg bg-[#0A0A0A]/80 text-white disabled:opacity-30 hover:bg-[#1A1A1A]"
                    title="Monter"
                  >
                    <GripVertical className="w-4 h-4" />
                  </button>
                </div>

                {/* Index badge */}
                <span className="absolute top-2 left-2 w-6 h-6 rounded-md bg-[#0A0A0A]/80 text-white text-xs font-mono flex items-center justify-center">
                  {idx + 1}
                </span>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between p-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleActive(img.id, img.active)}
                    className={cn(
                      'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors',
                      img.active
                        ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                        : 'bg-[#1A1A1A] text-[#666666] hover:text-[#A0A0A0]',
                    )}
                  >
                    {img.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {img.active ? 'Actif' : 'Inactif'}
                  </button>
                </div>
                <button
                  onClick={() => deleteImage(img.id)}
                  className="p-1.5 rounded-lg text-[#666666] hover:text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
