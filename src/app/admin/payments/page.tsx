'use client';

import { useState, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { formatPrice, formatDate } from '@/lib/utils/format';
import { PLANS } from '@/lib/stripe/plans';
import { DataTable, type Column } from '@/components/admin/DataTable';
import { StatsCard } from '@/components/admin/StatsCard';
import type { Payment, PaymentMethod, PaymentStatus } from '@/types/subscription';
import {
  TrendingUp,
  DollarSign,
  CreditCard,
  Bitcoin,
  Wallet,
  Filter,
} from 'lucide-react';

const METHOD_CONFIG: Record<PaymentMethod, { label: string; icon: React.ReactNode; color: string }> = {
  stripe: { label: 'Stripe', icon: <CreditCard className="w-3.5 h-3.5" />, color: 'text-blue-400' },
  btc: { label: 'Bitcoin', icon: <Bitcoin className="w-3.5 h-3.5" />, color: 'text-orange-400' },
  sol: { label: 'Solana', icon: <Wallet className="w-3.5 h-3.5" />, color: 'text-purple-400' },
};

const STATUS_COLORS: Record<PaymentStatus, string> = {
  pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
  completed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  failed: 'bg-red-500/10 text-red-400 border-red-500/30',
  refunded: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
};

const STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'En attente',
  completed: 'Complete',
  failed: 'Echoue',
  refunded: 'Rembourse',
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [methodFilter, setMethodFilter] = useState<PaymentMethod | 'all'>('all');

  useEffect(() => {
    async function fetchPayments() {
      const supabase = createClient();
      const { data } = await supabase
        .from('payments')
        .select('*')
        .order('created_at', { ascending: false });

      setPayments((data ?? []) as Payment[]);
      setLoading(false);
    }
    fetchPayments();
  }, []);

  const filtered = useMemo(() => {
    if (methodFilter === 'all') return payments;
    return payments.filter((p) => p.method === methodFilter);
  }, [payments, methodFilter]);

  const completedPayments = payments.filter((p) => p.status === 'completed');
  const totalRevenue = completedPayments.reduce((sum, p) => sum + p.amount, 0);

  // Compute revenue by plan
  const revenueByPlan = useMemo(() => {
    const map: Record<string, number> = {};
    completedPayments.forEach((p) => {
      const key = p.plan ?? 'Autre';
      map[key] = (map[key] ?? 0) + p.amount;
    });
    return map;
  }, [completedPayments]);

  // Estimate MRR from active monthly subscriptions
  const mrr = useMemo(() => {
    // Use last 30 days of completed payments as approximation
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return completedPayments
      .filter((p) => new Date(p.created_at) >= thirtyDaysAgo)
      .reduce((sum, p) => sum + p.amount, 0);
  }, [completedPayments]);

  const columns: Column<Payment>[] = [
    {
      key: 'created_at',
      label: 'Date',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-[#A0A0A0]">{formatDate(row.created_at)}</span>
      ),
    },
    {
      key: 'amount',
      label: 'Montant',
      sortable: true,
      render: (row) => (
        <span className="text-sm font-medium text-white">{formatPrice(row.amount, row.currency)}</span>
      ),
    },
    {
      key: 'method',
      label: 'Methode',
      sortable: true,
      render: (row) => {
        const cfg = METHOD_CONFIG[row.method];
        return (
          <span className={cn('inline-flex items-center gap-1.5 text-xs', cfg.color)}>
            {cfg.icon}
            {cfg.label}
          </span>
        );
      },
    },
    {
      key: 'plan',
      label: 'Plan',
      sortable: true,
      render: (row) => {
        const plan = PLANS.find((p) => p.id === row.plan);
        return (
          <span className="text-sm text-[#A0A0A0]">{plan?.name ?? row.plan ?? '—'}</span>
        );
      },
    },
    {
      key: 'status',
      label: 'Statut',
      sortable: true,
      render: (row) => (
        <span
          className={cn(
            'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
            STATUS_COLORS[row.status],
          )}
        >
          {STATUS_LABELS[row.status]}
        </span>
      ),
    },
    {
      key: 'user_id',
      label: 'Utilisateur',
      render: (row) => (
        <span className="text-xs text-[#666666] font-mono">{row.user_id.slice(0, 8)}...</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Paiements</h1>
        <p className="text-sm text-[#A0A0A0] mt-1">Suivi des revenus et transactions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard
          icon={<TrendingUp className="w-5 h-5" />}
          label="MRR"
          value={loading ? '...' : formatPrice(mrr)}
          trend={{ value: 12, label: 'vs mois dernier' }}
        />
        <StatsCard
          icon={<DollarSign className="w-5 h-5" />}
          label="Revenu total"
          value={loading ? '...' : formatPrice(totalRevenue)}
        />
        <StatsCard
          icon={<CreditCard className="w-5 h-5" />}
          label="Transactions"
          value={loading ? '...' : payments.length}
        />
        <StatsCard
          icon={<Wallet className="w-5 h-5" />}
          label="Taux de reussite"
          value={
            loading
              ? '...'
              : payments.length > 0
                ? `${Math.round((completedPayments.length / payments.length) * 100)}%`
                : '0%'
          }
        />
      </div>

      {/* Revenue by plan */}
      {!loading && Object.keys(revenueByPlan).length > 0 && (
        <div className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Revenu par plan</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {Object.entries(revenueByPlan).map(([planId, revenue]) => {
              const plan = PLANS.find((p) => p.id === planId);
              return (
                <div key={planId} className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-lg p-3">
                  <p className="text-xs text-[#A0A0A0] truncate">{plan?.name ?? planId}</p>
                  <p className="text-lg font-bold text-white mt-1">{formatPrice(revenue)}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="flex items-center gap-3">
        <Filter className="w-4 h-4 text-[#666666]" />
        <select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value as PaymentMethod | 'all')}
          className={cn(
            'h-10 px-3 rounded-lg text-sm',
            'bg-[#111111] border border-[#2A2A2A] text-[#A0A0A0]',
            'focus:outline-none focus:border-[#D4A532]',
          )}
        >
          <option value="all">Toutes les methodes</option>
          <option value="stripe">Stripe</option>
          <option value="btc">Bitcoin</option>
          <option value="sol">Solana</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-[#666666]">Chargement...</div>
      ) : (
        <DataTable
          columns={columns}
          data={filtered as (Payment & Record<string, unknown>)[]}
          pageSize={15}
          emptyMessage="Aucun paiement trouve"
          getRowKey={(row) => row.id as string}
        />
      )}
    </div>
  );
}
