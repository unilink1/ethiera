"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { Plus, Pencil, Trash2, Loader2, Save, User, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button, Modal, ModalFooter, Input, Textarea } from "@/components/ui";
import type { Coach } from "@/types/coach";

export default function AdminCoachesPage() {
  const supabase = createClient();
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Coach | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    specialty: "",
    bio: "",
    photo_url: "",
  });

  const fetchCoaches = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("coaches")
      .select("*")
      .order("created_at", { ascending: false });
    setCoaches((data ?? []) as Coach[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchCoaches();
  }, [fetchCoaches]);

  function openCreate() {
    setEditing(null);
    setForm({ name: "", specialty: "", bio: "", photo_url: "" });
    setModalOpen(true);
  }

  function openEdit(coach: Coach) {
    setEditing(coach);
    setForm({
      name: coach.name,
      specialty: coach.specialty ?? "",
      bio: coach.bio ?? "",
      photo_url: coach.photo_url ?? "",
    });
    setModalOpen(true);
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop();
    const filePath = `coaches/${Date.now()}.${ext}`;

    const { error } = await supabase.storage
      .from("uploads")
      .upload(filePath, file, { upsert: true });

    if (!error) {
      const { data: urlData } = supabase.storage
        .from("uploads")
        .getPublicUrl(filePath);
      setForm((f) => ({ ...f, photo_url: urlData.publicUrl }));
    }
  }

  async function handleSave() {
    if (!form.name.trim()) return;
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      specialty: form.specialty.trim() || null,
      bio: form.bio.trim() || null,
      photo_url: form.photo_url.trim() || null,
    };

    if (editing) {
      await supabase.from("coaches").update(payload).eq("id", editing.id);
    } else {
      await supabase.from("coaches").insert(payload);
    }

    setSaving(false);
    setModalOpen(false);
    fetchCoaches();
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer ce coach ?")) return;
    setDeleting(id);
    await supabase.from("coaches").delete().eq("id", id);
    setDeleting(null);
    fetchCoaches();
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white font-[family-name:var(--font-display)]">
          Coaches
        </h1>
        <Button icon={<Plus size={16} />} onClick={openCreate}>
          Ajouter
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#D4A532]" />
        </div>
      ) : coaches.length === 0 ? (
        <div className="text-center py-12 text-[#555]">
          Aucun coach pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {coaches.map((coach) => (
            <div
              key={coach.id}
              className="p-5 rounded-xl bg-[#111] border border-[#2A2A2A] hover:border-[#3A3A3A] transition-colors"
            >
              <div className="flex items-start gap-4 mb-3">
                <div className="w-14 h-14 rounded-full bg-[#1A1A1A] overflow-hidden flex items-center justify-center flex-shrink-0">
                  {coach.photo_url ? (
                    <Image
                      src={coach.photo_url}
                      alt={coach.name}
                      width={56}
                      height={56}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <User size={24} className="text-[#555]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-white font-semibold text-sm truncate">
                    {coach.name}
                  </h3>
                  {coach.specialty && (
                    <p className="text-[#D4A532] text-xs mt-0.5">{coach.specialty}</p>
                  )}
                </div>
              </div>
              {coach.bio && (
                <p className="text-[#A0A0A0] text-xs line-clamp-2 mb-4">
                  {coach.bio}
                </p>
              )}
              <div className="flex items-center gap-2 pt-3 border-t border-[#1A1A1A]">
                <button
                  onClick={() => openEdit(coach)}
                  className="flex items-center gap-1.5 text-xs text-[#A0A0A0] hover:text-[#D4A532] transition-colors"
                >
                  <Pencil size={12} />
                  Modifier
                </button>
                <button
                  onClick={() => handleDelete(coach.id)}
                  disabled={deleting === coach.id}
                  className="flex items-center gap-1.5 text-xs text-[#A0A0A0] hover:text-red-400 transition-colors disabled:opacity-50"
                >
                  {deleting === coach.id ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <Trash2 size={12} />
                  )}
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Modifier le coach" : "Nouveau coach"}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          {/* Photo upload */}
          <div>
            <label className="text-sm font-medium text-[#A0A0A0] block mb-1.5">
              Photo
            </label>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#1A1A1A] overflow-hidden flex items-center justify-center flex-shrink-0 border-2 border-dashed border-[#2A2A2A]">
                {form.photo_url ? (
                  <Image
                    src={form.photo_url}
                    alt="Preview"
                    width={64}
                    height={64}
                    className="object-cover w-full h-full"
                  />
                ) : (
                  <User size={24} className="text-[#555]" />
                )}
              </div>
              <label className="cursor-pointer flex items-center gap-2 text-sm text-[#D4A532] hover:text-[#E8C547] transition-colors">
                <Upload size={14} />
                Choisir une photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <Input
            label="Nom"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Nom du coach"
          />
          <Input
            label="Specialite"
            value={form.specialty}
            onChange={(e) => setForm((f) => ({ ...f, specialty: e.target.value }))}
            placeholder="Ex: Trading, Crypto..."
          />
          <Textarea
            label="Bio"
            value={form.bio}
            onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
            placeholder="Biographie du coach..."
          />
        </div>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setModalOpen(false)}>
            Annuler
          </Button>
          <Button onClick={handleSave} loading={saving} icon={<Save size={14} />}>
            {editing ? "Mettre a jour" : "Creer"}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
