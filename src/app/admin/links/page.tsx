"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Save,
  Loader2,
  Plus,
  Trash2,
  Link2,
  Type,
  GripVertical,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button, Input, Textarea } from "@/components/ui";
import { cn } from "@/lib/utils/cn";

interface SiteLink {
  id: string;
  label: string;
  url: string;
  position: string;
}

interface HeroContent {
  title: string;
  subtitle: string;
  cta_text: string;
  cta_url: string;
  secondary_cta_text: string;
  secondary_cta_url: string;
}

const DEFAULT_HERO: HeroContent = {
  title: "No Limits, Just Growth",
  subtitle: "",
  cta_text: "Commencer maintenant",
  cta_url: "/premium",
  secondary_cta_text: "Decouvrir les formations",
  secondary_cta_url: "/categories",
};

export default function AdminLinksPage() {
  const supabase = createClient();
  const [links, setLinks] = useState<SiteLink[]>([]);
  const [hero, setHero] = useState<HeroContent>(DEFAULT_HERO);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);

    const [{ data: linksData }, { data: heroData }] = await Promise.all([
      supabase
        .from("site_config")
        .select("value")
        .eq("key", "site_links")
        .single(),
      supabase
        .from("site_config")
        .select("value")
        .eq("key", "hero_content")
        .single(),
    ]);

    if (linksData?.value) {
      try {
        const parsed =
          typeof linksData.value === "string"
            ? JSON.parse(linksData.value)
            : linksData.value;
        setLinks(Array.isArray(parsed) ? parsed : []);
      } catch {
        setLinks([]);
      }
    }

    if (heroData?.value) {
      try {
        const parsed =
          typeof heroData.value === "string"
            ? JSON.parse(heroData.value)
            : heroData.value;
        setHero({ ...DEFAULT_HERO, ...parsed });
      } catch {
        setHero(DEFAULT_HERO);
      }
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function addLink() {
    setLinks((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        label: "",
        url: "",
        position: "header",
      },
    ]);
  }

  function updateLink(id: string, field: keyof SiteLink, value: string) {
    setLinks((prev) =>
      prev.map((l) => (l.id === id ? { ...l, [field]: value } : l))
    );
  }

  function removeLink(id: string) {
    setLinks((prev) => prev.filter((l) => l.id !== id));
  }

  async function handleSave() {
    setSaving(true);
    setSaved(false);

    const now = new Date().toISOString();

    await Promise.all([
      supabase.from("site_config").upsert(
        {
          key: "site_links",
          value: links,
          updated_at: now,
        },
        { onConflict: "key" }
      ),
      supabase.from("site_config").upsert(
        {
          key: "hero_content",
          value: hero,
          updated_at: now,
        },
        { onConflict: "key" }
      ),
    ]);

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4A532]" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-[#D4A532]/10 flex items-center justify-center">
          <Link2 className="h-5 w-5 text-[#D4A532]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white font-[family-name:var(--font-display)]">
            Liens et contenus
          </h1>
          <p className="text-sm text-[#A0A0A0]">
            Gere les liens du site et le contenu du hero
          </p>
        </div>
      </div>

      <div className="space-y-8">
        {/* Hero Content Editor */}
        <div className="p-6 rounded-xl bg-[#111] border border-[#2A2A2A]">
          <div className="flex items-center gap-2 mb-4">
            <Type size={16} className="text-[#D4A532]" />
            <h2 className="text-sm font-semibold text-white">
              Section Hero
            </h2>
          </div>
          <div className="space-y-4">
            <Input
              label="Titre principal"
              value={hero.title}
              onChange={(e) =>
                setHero((h) => ({ ...h, title: e.target.value }))
              }
              placeholder="No Limits, Just Growth"
            />
            <Textarea
              label="Sous-titre"
              value={hero.subtitle}
              onChange={(e) =>
                setHero((h) => ({ ...h, subtitle: e.target.value }))
              }
              placeholder="Description du hero..."
              className="min-h-[80px]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Texte CTA principal"
                value={hero.cta_text}
                onChange={(e) =>
                  setHero((h) => ({ ...h, cta_text: e.target.value }))
                }
              />
              <Input
                label="URL CTA principal"
                value={hero.cta_url}
                onChange={(e) =>
                  setHero((h) => ({ ...h, cta_url: e.target.value }))
                }
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Texte CTA secondaire"
                value={hero.secondary_cta_text}
                onChange={(e) =>
                  setHero((h) => ({
                    ...h,
                    secondary_cta_text: e.target.value,
                  }))
                }
              />
              <Input
                label="URL CTA secondaire"
                value={hero.secondary_cta_url}
                onChange={(e) =>
                  setHero((h) => ({
                    ...h,
                    secondary_cta_url: e.target.value,
                  }))
                }
              />
            </div>
          </div>
        </div>

        {/* Site Links */}
        <div className="p-6 rounded-xl bg-[#111] border border-[#2A2A2A]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Link2 size={16} className="text-[#D4A532]" />
              <h2 className="text-sm font-semibold text-white">
                Liens du site
              </h2>
            </div>
            <Button variant="ghost" size="sm" icon={<Plus size={14} />} onClick={addLink}>
              Ajouter
            </Button>
          </div>

          {links.length === 0 ? (
            <p className="text-sm text-[#555] text-center py-6">
              Aucun lien personnalise. Clique sur Ajouter pour commencer.
            </p>
          ) : (
            <div className="space-y-3">
              {links.map((link) => (
                <div
                  key={link.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-[#0A0A0A] border border-[#1A1A1A]"
                >
                  <GripVertical
                    size={16}
                    className="text-[#555] mt-2.5 flex-shrink-0 cursor-grab"
                  />
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <Input
                      value={link.label}
                      onChange={(e) =>
                        updateLink(link.id, "label", e.target.value)
                      }
                      placeholder="Label"
                    />
                    <Input
                      value={link.url}
                      onChange={(e) =>
                        updateLink(link.id, "url", e.target.value)
                      }
                      placeholder="URL"
                    />
                    <select
                      value={link.position}
                      onChange={(e) =>
                        updateLink(link.id, "position", e.target.value)
                      }
                      className="h-10 px-3 rounded-lg bg-white/5 border border-[#2A2A2A] text-white text-sm focus:outline-none focus:border-[#D4A532]"
                    >
                      <option value="header">Header</option>
                      <option value="footer">Footer</option>
                      <option value="sidebar">Sidebar</option>
                    </select>
                  </div>
                  <button
                    onClick={() => removeLink(link.id)}
                    className="p-1.5 rounded-lg text-[#A0A0A0] hover:text-red-400 hover:bg-red-500/10 transition-colors mt-1 flex-shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Save */}
        <div className="flex items-center justify-end gap-4">
          {saved && (
            <span className="text-sm text-emerald-400">
              Modifications sauvegardees
            </span>
          )}
          <Button
            onClick={handleSave}
            loading={saving}
            icon={<Save size={14} />}
            size="lg"
          >
            Sauvegarder
          </Button>
        </div>
      </div>
    </div>
  );
}
