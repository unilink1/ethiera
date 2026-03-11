"use client";

import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2, Loader2, Save, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";
import { Button, Modal, ModalFooter, Input } from "@/components/ui";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  created_at: string;
}

export default function AdminCategoriesPage() {
  const supabase = createClient();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const [form, setForm] = useState({ name: "", slug: "", description: "", sort_order: 0 });

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });
    setCategories((data ?? []) as Category[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  function openCreate() {
    setEditing(null);
    setForm({ name: "", slug: "", description: "", sort_order: 0 });
    setModalOpen(true);
  }

  function openEdit(cat: Category) {
    setEditing(cat);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description ?? "",
      sort_order: cat.sort_order,
    });
    setModalOpen(true);
  }

  function generateSlug(name: string) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }

  async function handleSave() {
    if (!form.name.trim()) return;
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || generateSlug(form.name),
      description: form.description.trim() || null,
      sort_order: form.sort_order,
    };

    if (editing) {
      await supabase.from("categories").update(payload).eq("id", editing.id);
    } else {
      await supabase.from("categories").insert(payload);
    }

    setSaving(false);
    setModalOpen(false);
    fetchCategories();
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer cette categorie ?")) return;
    setDeleting(id);
    await supabase.from("categories").delete().eq("id", id);
    setDeleting(null);
    fetchCategories();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white font-[family-name:var(--font-display)]">
          Categories
        </h1>
        <Button icon={<Plus size={16} />} onClick={openCreate}>
          Ajouter
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#D4A532]" />
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-12 text-[#555]">
          Aucune categorie pour le moment.
        </div>
      ) : (
        <div className="border border-[#2A2A2A] rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#111] border-b border-[#2A2A2A]">
                <th className="text-left px-4 py-3 text-[#A0A0A0] font-medium">Nom</th>
                <th className="text-left px-4 py-3 text-[#A0A0A0] font-medium hidden sm:table-cell">Slug</th>
                <th className="text-left px-4 py-3 text-[#A0A0A0] font-medium hidden md:table-cell">Ordre</th>
                <th className="text-right px-4 py-3 text-[#A0A0A0] font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr
                  key={cat.id}
                  className="border-b border-[#1A1A1A] hover:bg-[#0D0D0D] transition-colors"
                >
                  <td className="px-4 py-3 text-white font-medium">{cat.name}</td>
                  <td className="px-4 py-3 text-[#A0A0A0] hidden sm:table-cell font-mono text-xs">
                    {cat.slug}
                  </td>
                  <td className="px-4 py-3 text-[#A0A0A0] hidden md:table-cell">{cat.sort_order}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(cat)}
                        className="p-1.5 rounded-lg text-[#A0A0A0] hover:text-[#D4A532] hover:bg-[#D4A532]/10 transition-colors"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(cat.id)}
                        disabled={deleting === cat.id}
                        className="p-1.5 rounded-lg text-[#A0A0A0] hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
                      >
                        {deleting === cat.id ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Trash2 size={14} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Modifier la categorie" : "Nouvelle categorie"}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <Input
            label="Nom"
            value={form.name}
            onChange={(e) => {
              setForm((f) => ({
                ...f,
                name: e.target.value,
                slug: editing ? f.slug : generateSlug(e.target.value),
              }));
            }}
            placeholder="Ex: Trading, Investissement..."
          />
          <Input
            label="Slug"
            value={form.slug}
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            placeholder="trading"
          />
          <Input
            label="Description"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="Description optionnelle"
          />
          <Input
            label="Ordre d'affichage"
            type="number"
            value={form.sort_order.toString()}
            onChange={(e) =>
              setForm((f) => ({ ...f, sort_order: parseInt(e.target.value) || 0 }))
            }
          />
        </div>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setModalOpen(false)}>
            Annuler
          </Button>
          <Button
            onClick={handleSave}
            loading={saving}
            icon={<Save size={14} />}
          >
            {editing ? "Mettre a jour" : "Creer"}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
