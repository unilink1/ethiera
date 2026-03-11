'use client';

import { useState, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { formatDate } from '@/lib/utils/format';
import { DataTable, type Column } from '@/components/admin/DataTable';
import { StatsCard } from '@/components/admin/StatsCard';
import type { Profile } from '@/types/user';
import {
  Users,
  UserCheck,
  UserX,
  Search,
  Shield,
  ShieldOff,
} from 'lucide-react';

interface UserRow extends Profile {
  email?: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchUsers() {
      const supabase = createClient();
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      setUsers((data ?? []) as UserRow[]);
      setLoading(false);
    }
    fetchUsers();
  }, []);

  const filtered = useMemo(() => {
    if (!search) return users;
    const q = search.toLowerCase();
    return users.filter(
      (u) =>
        u.full_name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q),
    );
  }, [users, search]);

  const activeCount = users.filter((u) => u.subscription_status === 'active').length;
  const blockedCount = users.filter((u) => u.subscription_status === 'blocked').length;

  const toggleBlock = async (userId: string, currentStatus: string) => {
    const supabase = createClient();
    const newStatus = currentStatus === 'blocked' ? 'inactive' : 'blocked';
    await supabase.from('profiles').update({ subscription_status: newStatus }).eq('id', userId);
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, subscription_status: newStatus } : u)),
    );
  };

  const columns: Column<UserRow>[] = [
    {
      key: 'full_name',
      label: 'Utilisateur',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#1A1A1A] border border-[#2A2A2A] flex items-center justify-center shrink-0">
            {row.avatar_url ? (
              <img src={row.avatar_url} alt="" className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <span className="text-xs font-medium text-[#A0A0A0]">
                {row.full_name?.charAt(0)?.toUpperCase() ?? '?'}
              </span>
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-white">{row.full_name ?? 'Sans nom'}</p>
            <p className="text-xs text-[#666666]">{row.email ?? row.id.slice(0, 8)}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'subscription_plan',
      label: 'Plan',
      sortable: true,
      render: (row) => (
        <span className="text-sm text-[#A0A0A0]">{row.subscription_plan ?? 'Aucun'}</span>
      ),
    },
    {
      key: 'subscription_status',
      label: 'Statut',
      sortable: true,
      render: (row) => {
        const status = row.subscription_status;
        return (
          <span
            className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border',
              status === 'active' && 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
              status === 'blocked' && 'bg-red-500/10 text-red-400 border-red-500/30',
              status !== 'active' && status !== 'blocked' && 'bg-[#666666]/10 text-[#666666] border-[#666666]/30',
            )}
          >
            <span
              className={cn(
                'w-1.5 h-1.5 rounded-full',
                status === 'active' && 'bg-emerald-400',
                status === 'blocked' && 'bg-red-400',
                status !== 'active' && status !== 'blocked' && 'bg-[#666666]',
              )}
            />
            {status === 'active' ? 'Actif' : status === 'blocked' ? 'Bloque' : 'Inactif'}
          </span>
        );
      },
    },
    {
      key: 'role',
      label: 'Role',
      render: (row) => (
        <span className={cn('text-xs', row.role === 'admin' ? 'text-[#D4A532]' : 'text-[#666666]')}>
          {row.role === 'admin' ? 'Admin' : 'Utilisateur'}
        </span>
      ),
    },
    {
      key: 'created_at',
      label: 'Inscription',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-[#A0A0A0]">{formatDate(row.created_at)}</span>
      ),
    },
    {
      key: 'actions',
      label: '',
      className: 'w-12',
      render: (row) => {
        if (row.role === 'admin') return null;
        const isBlocked = row.subscription_status === 'blocked';
        return (
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleBlock(row.id, row.subscription_status);
            }}
            className={cn(
              'p-2 rounded-lg transition-colors',
              isBlocked
                ? 'text-emerald-400 hover:bg-emerald-500/10'
                : 'text-[#666666] hover:text-red-400 hover:bg-red-500/10',
            )}
            title={isBlocked ? 'Debloquer' : 'Bloquer'}
          >
            {isBlocked ? <ShieldOff className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
          </button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Utilisateurs</h1>
        <p className="text-sm text-[#A0A0A0] mt-1">Gestion des comptes utilisateurs</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard
          icon={<Users className="w-5 h-5" />}
          label="Total"
          value={loading ? '...' : users.length}
        />
        <StatsCard
          icon={<UserCheck className="w-5 h-5" />}
          label="Actifs"
          value={loading ? '...' : activeCount}
        />
        <StatsCard
          icon={<UserX className="w-5 h-5" />}
          label="Bloques"
          value={loading ? '...' : blockedCount}
        />
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#666666]" />
        <input
          type="text"
          placeholder="Rechercher par nom, email ou ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={cn(
            'w-full h-10 pl-10 pr-4 rounded-lg text-sm',
            'bg-[#111111] border border-[#2A2A2A] text-white placeholder:text-[#555555]',
            'focus:outline-none focus:border-[#D4A532] focus:ring-1 focus:ring-[#D4A532]/30',
          )}
        />
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-[#666666]">Chargement...</div>
      ) : (
        <DataTable
          columns={columns}
          data={filtered as (UserRow & Record<string, unknown>)[]}
          pageSize={15}
          emptyMessage="Aucun utilisateur trouve"
          getRowKey={(row) => row.id as string}
        />
      )}
    </div>
  );
}
