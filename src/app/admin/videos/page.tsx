"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
  Upload,
  Trash2,
  Loader2,
  Film,
  Link2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button, Input, Modal, ModalFooter } from "@/components/ui";
import { cn } from "@/lib/utils/cn";
import type { Formation, Chapter } from "@/types/formation";

interface VideoItem {
  name: string;
  url: string;
  size: number;
  created_at: string;
}

export default function AdminVideosPage() {
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [formations, setFormations] = useState<Formation[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [deleting, setDeleting] = useState<string | null>(null);

  // Associate modal
  const [associateModal, setAssociateModal] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [selectedFormation, setSelectedFormation] = useState("");
  const [selectedChapter, setSelectedChapter] = useState("");
  const [associating, setAssociating] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);

    const [{ data: filesList }, { data: formationsData }] = await Promise.all([
      supabase.storage.from("videos").list("", {
        limit: 200,
        sortBy: { column: "created_at", order: "desc" },
      }),
      supabase
        .from("formations")
        .select("*")
        .order("title", { ascending: true }),
    ]);

    if (filesList) {
      const items: VideoItem[] = filesList
        .filter((f) => !f.name.startsWith("."))
        .map((f) => {
          const { data: urlData } = supabase.storage
            .from("videos")
            .getPublicUrl(f.name);
          return {
            name: f.name,
            url: urlData.publicUrl,
            size: f.metadata?.size ?? 0,
            created_at: f.created_at ?? "",
          };
        });
      setVideos(items);
    }

    setFormations((formationsData ?? []) as Formation[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Fetch chapters when formation changes
  useEffect(() => {
    if (!selectedFormation) {
      setChapters([]);
      return;
    }
    async function loadChapters() {
      const { data } = await supabase
        .from("chapters")
        .select("*")
        .eq("formation_id", selectedFormation)
        .order("sort_order", { ascending: true });
      setChapters((data ?? []) as Chapter[]);
    }
    loadChapters();
  }, [selectedFormation, supabase]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadProgress(0);

    const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;

    // Simulate progress since supabase doesn't provide upload progress
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => Math.min(prev + 10, 90));
    }, 500);

    const { error } = await supabase.storage
      .from("videos")
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
      });

    clearInterval(progressInterval);

    if (error) {
      console.error("Upload error:", error);
      setUploadProgress(0);
    } else {
      setUploadProgress(100);
      await fetchData();
    }

    setUploading(false);
    setUploadProgress(0);

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleDelete(name: string) {
    if (!confirm("Supprimer cette video ?")) return;
    setDeleting(name);
    await supabase.storage.from("videos").remove([name]);
    setDeleting(null);
    fetchData();
  }

  function openAssociate(video: VideoItem) {
    setSelectedVideo(video);
    setSelectedFormation("");
    setSelectedChapter("");
    setAssociateModal(true);
  }

  async function handleAssociate() {
    if (!selectedVideo || !selectedChapter) return;
    setAssociating(true);

    await supabase
      .from("chapters")
      .update({ video_url: selectedVideo.url })
      .eq("id", selectedChapter);

    setAssociating(false);
    setAssociateModal(false);
  }

  function formatFileSize(bytes: number) {
    if (!bytes) return "N/A";
    const mb = bytes / (1024 * 1024);
    return mb >= 1 ? `${mb.toFixed(1)} MB` : `${(bytes / 1024).toFixed(0)} KB`;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#D4A532]/10 flex items-center justify-center">
            <Film className="h-5 w-5 text-[#D4A532]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white font-[family-name:var(--font-display)]">
              Videos
            </h1>
            <p className="text-sm text-[#A0A0A0]">
              {videos.length} video{videos.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={handleUpload}
            className="hidden"
          />
          <Button
            icon={<Upload size={16} />}
            onClick={() => fileInputRef.current?.click()}
            loading={uploading}
          >
            {uploading ? `${uploadProgress}%` : "Uploader"}
          </Button>
        </div>
      </div>

      {/* Upload progress */}
      {uploading && (
        <div className="mb-6 p-4 rounded-xl bg-[#111] border border-[#2A2A2A]">
          <div className="flex items-center justify-between mb-2 text-sm">
            <span className="text-white">Upload en cours...</span>
            <span className="text-[#D4A532]">{uploadProgress}%</span>
          </div>
          <div className="h-2 rounded-full bg-[#1A1A1A] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D4A532] to-[#E8C547] transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Upload area */}
      <div
        onClick={() => !uploading && fileInputRef.current?.click()}
        className={cn(
          "mb-8 p-8 rounded-xl border-2 border-dashed text-center cursor-pointer transition-colors",
          "border-[#2A2A2A] hover:border-[#D4A532]/40 hover:bg-[#D4A532]/5"
        )}
      >
        <Upload className="h-8 w-8 text-[#555] mx-auto mb-3" />
        <p className="text-sm text-[#A0A0A0]">
          Clique ou glisse un fichier video ici
        </p>
        <p className="text-xs text-[#555] mt-1">MP4, WebM, MOV</p>
      </div>

      {/* Videos list */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[#D4A532]" />
        </div>
      ) : videos.length === 0 ? (
        <div className="text-center py-12 text-[#555]">
          Aucune video uploadee pour le moment.
        </div>
      ) : (
        <div className="space-y-2">
          {videos.map((video) => (
            <div
              key={video.name}
              className="flex items-center gap-4 p-4 rounded-xl bg-[#111] border border-[#2A2A2A] hover:border-[#3A3A3A] transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-[#1A1A1A] flex items-center justify-center flex-shrink-0">
                <Film size={16} className="text-[#D4A532]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate font-mono">
                  {video.name}
                </p>
                <p className="text-xs text-[#666] mt-0.5">
                  {formatFileSize(video.size)}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => openAssociate(video)}
                  className="p-1.5 rounded-lg text-[#A0A0A0] hover:text-[#D4A532] hover:bg-[#D4A532]/10 transition-colors"
                  title="Associer a un chapitre"
                >
                  <Link2 size={14} />
                </button>
                <button
                  onClick={() => handleDelete(video.name)}
                  disabled={deleting === video.name}
                  className="p-1.5 rounded-lg text-[#A0A0A0] hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
                >
                  {deleting === video.name ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Associate Modal */}
      <Modal
        open={associateModal}
        onClose={() => setAssociateModal(false)}
        title="Associer la video"
        description={selectedVideo?.name}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-[#A0A0A0] block mb-1.5">
              Formation
            </label>
            <select
              value={selectedFormation}
              onChange={(e) => {
                setSelectedFormation(e.target.value);
                setSelectedChapter("");
              }}
              className="w-full h-10 px-4 rounded-lg bg-white/5 border border-[#2A2A2A] text-white text-sm focus:outline-none focus:border-[#D4A532] transition-colors"
            >
              <option value="">Selectionner une formation</option>
              {formations.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.title}
                </option>
              ))}
            </select>
          </div>

          {selectedFormation && (
            <div>
              <label className="text-sm font-medium text-[#A0A0A0] block mb-1.5">
                Chapitre
              </label>
              {chapters.length === 0 ? (
                <p className="text-xs text-[#555] p-3 bg-[#0A0A0A] rounded-lg">
                  Aucun chapitre pour cette formation.
                </p>
              ) : (
                <select
                  value={selectedChapter}
                  onChange={(e) => setSelectedChapter(e.target.value)}
                  className="w-full h-10 px-4 rounded-lg bg-white/5 border border-[#2A2A2A] text-white text-sm focus:outline-none focus:border-[#D4A532] transition-colors"
                >
                  <option value="">Selectionner un chapitre</option>
                  {chapters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.sort_order}. {c.title}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}
        </div>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setAssociateModal(false)}>
            Annuler
          </Button>
          <Button
            onClick={handleAssociate}
            loading={associating}
            disabled={!selectedChapter}
            icon={<CheckCircle size={14} />}
          >
            Associer
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
