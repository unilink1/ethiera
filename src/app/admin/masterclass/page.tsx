"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Save,
  Calendar,
  Users,
  Clock,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button, Modal, ModalFooter, Input, Textarea } from "@/components/ui";
import type { Masterclass } from "@/types/masterclass";
import type { Coach } from "@/types/coach";

export default function AdminMasterclassPage() {
  const supabase = createClient();
  const [masterclasses, setMasterclasses] = useState<Masterclass[]>([]);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Masterclass | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    image_url: "",
    coach_id: "",
    scheduled_at: "",
    duration_minutes: 60,
    max_participants: 50,
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [{ data: mcData }, { data: coachData }] = await Promise.all([
      supabase
        .from("masterclasses")
        .select("*")
        .order("scheduled_at", { ascending: false }),
      supabase.from("coaches").select("*").order("name"),
    ]);
    setMasterclasses((mcData ?? []) as Masterclass[]);
    setCoaches((coachData ?? []) as Coach[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function openCreate() {
    setEditing(null);
    setForm({
      title: "",
      description: "",
      image_url: "",
      coach_id: "",
      scheduled_at: "",
      duration_minutes: 60,
      max_participants: 50,
    });
    setModalOpen(true);
  }

  function openEdit(mc: Masterclass) {
    setEditing(mc);
    setForm({
      title: mc.title,
      description: mc.description ?? "",
      image_url: mc.image_url ?? "",
      coach_id: mc.coach_id ?? "",
      scheduled_at: mc.scheduled_at
        ? new Date(mc.scheduled_at).toISOString().slice(0, 16)
        : "",
      duration_minutes: mc.duration_minutes ?? 60,
      max_participants: mc.max_participants ?? 50,
    });
    setModalOpen(true);
  }

  async function handleSave() {
    if (!form.title.trim()) return;
    setSaving(true);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      image_url: form.image_url.trim() || null,
      coach_id: form.coach_id || null,
      scheduled_at: form.scheduled_at
        ? new Date(form.scheduled_at).toISOString()
        : new Date().toISOString(),
      duration_minutes: form.duration_minutes,
      max_participants: form.max_participants,
    };

    if (editing) {
      await supabase.from("masterclasses").update(payload).eq("id", editing.id);
    } else {
      await supabase.from("masterclasses").insert(payload);
    }

    setSaving(false);
    setModalOpen(false);
    fetchData();
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer cette masterclass ?")) return;
    setDeleting(id);
    await supabase.from("masterclasses").delete().eq("id", id);
    setDeleting(null);
    fetchData();
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white font-[family-name:var(--font-display)]">
          Masterclass
        </h1>
        <Button icon={<Plus size={16} />} onClick={openCreate}>
          Ajouter
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#D4A532]" />
        </div>
      ) : masterclasses.length === 0 ? (
        <div className="text-center py-12 text-[#555]">
          Aucune masterclass pour le moment.
        </div>
      ) : (
        <div className="space-y-3">
          {masterclasses.map((mc) => {
            const coach = coaches.find((c) => c.id === mc.coach_id);
            return (
              <div
                key={mc.id}
                className="p-5 rounded-xl bg-[#111] border border-[#2A2A2A] hover:border-[#3A3A3A] transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-white font-semibold text-sm mb-2">
                      {mc.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#A0A0A0]">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        {formatDate(mc.scheduled_at)}
                      </span>
                      {mc.duration_minutes && (
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {mc.duration_minutes} min
                        </span>
                      )}
                      {mc.max_participants && (
                        <span className="flex items-center gap-1">
                          <Users size={12} />
                          Max {mc.max_participants}
                        </span>
                      )}
                      {coach && (
                        <span className="text-[#D4A532]">{coach.name}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => openEdit(mc)}
                      className="p-1.5 rounded-lg text-[#A0A0A0] hover:text-[#D4A532] hover:bg-[#D4A532]/10 transition-colors"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(mc.id)}
                      disabled={deleting === mc.id}
                      className="p-1.5 rounded-lg text-[#A0A0A0] hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
                    >
                      {deleting === mc.id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Modifier la masterclass" : "Nouvelle masterclass"}
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <Input
            label="Titre"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="Titre de la masterclass"
          />
          <Textarea
            label="Description"
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
            placeholder="Description..."
          />
          <Input
            label="Image URL"
            value={form.image_url}
            onChange={(e) =>
              setForm((f) => ({ ...f, image_url: e.target.value }))
            }
            placeholder="https://..."
          />
          <div>
            <label className="text-sm font-medium text-[#A0A0A0] block mb-1.5">
              Coach
            </label>
            <select
              value={form.coach_id}
              onChange={(e) =>
                setForm((f) => ({ ...f, coach_id: e.target.value }))
              }
              className="w-full h-10 px-4 rounded-lg bg-white/5 border border-[#2A2A2A] text-white text-sm focus:outline-none focus:border-[#D4A532] transition-colors"
            >
              <option value="">Aucun coach</option>
              {coaches.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Date et heure"
            type="datetime-local"
            value={form.scheduled_at}
            onChange={(e) =>
              setForm((f) => ({ ...f, scheduled_at: e.target.value }))
            }
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Duree (min)"
              type="number"
              value={form.duration_minutes.toString()}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  duration_minutes: parseInt(e.target.value) || 60,
                }))
              }
            />
            <Input
              label="Max participants"
              type="number"
              value={form.max_participants.toString()}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  max_participants: parseInt(e.target.value) || 50,
                }))
              }
            />
          </div>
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
