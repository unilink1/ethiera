'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { formatDate } from '@/lib/utils/format';
import { DataTable, type Column } from '@/components/admin/DataTable';
import type { Formation, FormationStatus, FormationLevel } from '@/types/formation';
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  MoreHorizontal,
} from 'lucide-react';

const STATUS_CONFIG: Record<FormationStatus, { label: string; color: string }> = {
  brouillon: { label: 'Brouillon', color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' },
  publie: { label: 'Publie', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' },
  archive: { label: 'Archive', color: 'bg-[#666666]/10 text-[#666666] border-[#666666]/30' },
};

const LEVEL_LABELS: Record<FormationLevel, string> = {
  debutant: 'Debutant',
  intermediaire: 'Intermediaire',
  avance: 'Avance',
  expert: 'Expert',
};

export default function FormationsPage() {
  const router = useRouter();
  const [formations, setFormations] = useState<Formation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FormationStatus | 'all'>('all');
  const [levelFilter, setLevelFilter] = useState<FormationLevel | 'all'>('all');
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  useEffect(() => {
    async function fetchFormations() {
      const supabase = createClient();
      const { data } = await supabase
        .from('formations')
        .select('*')
        .order('created_at', { ascending: false });

      setFormations((data ?? []) as Formation[]);
      setLoading(false);
    }
    fetchFormations();
  }, []);

  const filtered = useMemo(() => {
    return formations.filter((f) => {
      if (search && !f.title.toLowerCase().includes(search.toLowerCase())) return false;
      if (statusFilter !== 'all' && f.status !== statusFilter) return false;
      if (levelFilter !== 'all' && f.level !== levelFilter) return false;
      return true;
    });
  }, [formations, search, statusFilter, levelFilter]);

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette formation ?')) return;
    const supabase = createClient();
    await supabase.from('formations').delete().eq('id', id);
    setFormations((prev) => prev.filter((f) => f.id !== id));
    setMenuOpen(null);
  };

  const columns: Column<Formation>[] = [
    {
      key: 'title',
      label: 'Titre',
      sortable: true,
      render: (row) => (
        <div className="max-w-[300px]">
          <p className="text-sm font-medium text-white truncate">{row.title}</p>
          <p className="text-xs text-[#666666] truncate">{row.slug}</p>
        </div>
      ),
    },
    {
      key: 'level',
      label: 'Niveau',
      sortable: true,
      render: (row) =>
        row.level ? (
          <span className="text-xs text-[#A0A0A0]">{LEVEL_LABELS[row.level]}</span>
        ) : (
          <span className="text-xs text-[#666666]">—</span>
        ),
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      render: (row) => {
        const cfg = STATUS_CONFIG[row.status];
        return (
          <span
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border',
              cfg.color,
            )}
          >
            <span
              className={cn(
                'w-1.5 h-1.5 rounded-full',
                row.status === 'publie' ? 'bg-emerald-400' : row.status === 'brouillon' ? 'bg-yellow-400' : 'bg-[#666666]',
              )}
            />
            {cfg.label}
          </span>
        );
      },
    },
    {
      key: 'created_at',
      label: 'Date',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-[#A0A0A0]">{formatDate(row.created_at)}</span>
      ),
    },
    {
      key: 'actions',
      label: '',
      className: 'w-12',
      render: (row) => (
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(menuOpen === row.id ? null : row.id);
            }}
            className="p-1.5 rounded-lg text-[#666666] hover:text-white hover:bg-[#1A1A1A] transition-colors"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
          {menuOpen === row.id && (
            <div className="absolute right-0 top-8 z-30 w-40 bg-[#111111] border border-[#2A2A2A] rounded-lg shadow-xl py-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/admin/formations/${row.id}`);
                  setMenuOpen(null);
                }}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-[#A0A0A0] hover:bg-[#1A1A1A] hover:text-white"
              >
                <Edit className="w-3.5 h-3.5" /> Modifier
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(`/formations/${row.slug}`, '_blank');
                  setMenuOpen(null);
                }}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-[#A0A0A0] hover:bg-[#1A1A1A] hover:text-white"
              >
                <Eye className="w-3.5 h-3.5" /> Voir
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(row.id);
                }}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="w-3.5 h-3.5" /> Supprimer
              </button>
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Formations</h1>
          <p className="text-sm text-[#A0A0A0] mt-1">{formations.length} formation{formations.length > 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => router.push('/admin/formations/new')}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium',
            'bg-gradient-to-r from-[#D4A532] to-[#E8C547] text-[#0A0A0A]',
            'hover:shadow-[0_0_20px_rgba(212,165,50,0.3)] transition-shadow',
          )}
        >
          <Plus className="w-4 h-4" />
          Nouvelle formation
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#666666]" />
          <input
            type="text"
            placeholder="Rechercher une formation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn(
              'w-full h-10 pl-10 pr-4 rounded-lg text-sm',
              'bg-[#111111] border border-[#2A2A2A] text-white placeholder:text-[#555555]',
              'focus:outline-none focus:border-[#D4A532] focus:ring-1 focus:ring-[#D4A532]/30',
            )}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as FormationStatus | 'all')}
          className={cn(
            'h-10 px-3 rounded-lg text-sm',
            'bg-[#111111] border border-[#2A2A2A] text-[#A0A0A0]',
            'focus:outline-none focus:border-[#D4A532]',
          )}
        >
          <option value="all">Tous les statuts</option>
          <option value="brouillon">Brouillon</option>
          <option value="publie">Publie</option>
          <option value="archive">Archive</option>
        </select>
        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value as FormationLevel | 'all')}
          className={cn(
            'h-10 px-3 rounded-lg text-sm',
            'bg-[#111111] border border-[#2A2A2A] text-[#A0A0A0]',
            'focus:outline-none focus:border-[#D4A532]',
          )}
        >
          <option value="all">Tous les niveaux</option>
          <option value="debutant">Debutant</option>
          <option value="intermediaire">Intermediaire</option>
          <option value="avance">Avance</option>
          <option value="expert">Expert</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-[#666666]">
          Chargement...
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filtered as (Formation & Record<string, unknown>)[]}
          pageSize={12}
          emptyMessage="Aucune formation trouvee"
          onRowClick={(row) => router.push(`/admin/formations/${row.id}`)}
          getRowKey={(row) => row.id as string}
        />
      )}
    </div>
  );
}
