'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { formatPrice, formatDate } from '@/lib/utils/format';
import { PLANS } from '@/lib/stripe/plans';
import { StatsCard } from '@/components/admin/StatsCard';
import {
  Users,
  CreditCard,
  TrendingUp,
  GraduationCap,
  Plus,
  UserPlus,
  Settings,
  Eye,
  ArrowRight,
} from 'lucide-react';
import Link from 'next/link';

interface DashboardStats {
  totalUsers: number;
  activeSubscriptions: number;
  mrr: number;
  totalFormations: number;
}

interface RecentActivity {
  id: string;
  type: 'user' | 'payment' | 'formation';
  label: string;
  detail: string;
  date: string;
}

const QUICK_ACTIONS = [
  { label: 'Nouvelle formation', href: '/admin/formations?new=1', icon: <Plus className="w-4 h-4" /> },
  { label: 'Ajouter un utilisateur', href: '/admin/users', icon: <UserPlus className="w-4 h-4" /> },
  { label: 'Mode veille', href: '/admin/screensaver', icon: <Eye className="w-4 h-4" /> },
  { label: 'Parametres', href: '/admin/settings', icon: <Settings className="w-4 h-4" /> },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    activeSubscriptions: 0,
    mrr: 0,
    totalFormations: 0,
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      const supabase = createClient();

      const [usersRes, formationsRes, paymentsRes] = await Promise.all([
        supabase.from('profiles').select('id, subscription_status, subscription_plan, created_at', { count: 'exact' }),
        supabase.from('formations').select('id', { count: 'exact' }),
        supabase.from('payments').select('*').eq('status', 'completed').order('created_at', { ascending: false }).limit(20),
      ]);

      const totalUsers = usersRes.count ?? 0;
      const profiles = usersRes.data ?? [];
      const activeSubscriptions = profiles.filter((p) => p.subscription_status === 'active').length;

      // Calculate MRR from active subscriptions
      let mrr = 0;
      profiles.forEach((p) => {
        if (p.subscription_status === 'active' && p.subscription_plan) {
          const plan = PLANS.find((pl) => pl.id === p.subscription_plan);
          if (plan && plan.interval === 'month') {
            mrr += plan.price;
          }
        }
      });

      setStats({
        totalUsers,
        activeSubscriptions,
        mrr,
        totalFormations: formationsRes.count ?? 0,
      });

      // Build recent activity from payments + recent users
      const activities: RecentActivity[] = [];

      // Recent payments
      (paymentsRes.data ?? []).slice(0, 5).forEach((p) => {
        activities.push({
          id: `payment-${p.id}`,
          type: 'payment',
          label: 'Paiement recu',
          detail: `${formatPrice(p.amount, p.currency)} via ${p.method}`,
          date: p.created_at,
        });
      });

      // Recent users
      const recentUsers = [...profiles]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 3);
      recentUsers.forEach((u) => {
        activities.push({
          id: `user-${u.id}`,
          type: 'user',
          label: 'Nouvel utilisateur',
          detail: `Inscription`,
          date: u.created_at,
        });
      });

      activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setRecentActivity(activities.slice(0, 8));
      setLoading(false);
    }

    fetchStats();
  }, []);

  const stagger = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-[#A0A0A0] mt-1">Vue d&apos;ensemble de la plateforme ETHIERA</p>
      </div>

      {/* Stats grid */}
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <motion.div variants={fadeUp}>
          <StatsCard
            icon={<Users className="w-5 h-5" />}
            label="Utilisateurs"
            value={loading ? '...' : stats.totalUsers}
            trend={{ value: 12, label: 'vs mois dernier' }}
          />
        </motion.div>
        <motion.div variants={fadeUp}>
          <StatsCard
            icon={<CreditCard className="w-5 h-5" />}
            label="Abonnements actifs"
            value={loading ? '...' : stats.activeSubscriptions}
            trend={{ value: 8, label: 'vs mois dernier' }}
          />
        </motion.div>
        <motion.div variants={fadeUp}>
          <StatsCard
            icon={<TrendingUp className="w-5 h-5" />}
            label="MRR"
            value={loading ? '...' : formatPrice(stats.mrr)}
            trend={{ value: 15, label: 'vs mois dernier' }}
          />
        </motion.div>
        <motion.div variants={fadeUp}>
          <StatsCard
            icon={<GraduationCap className="w-5 h-5" />}
            label="Formations"
            value={loading ? '...' : stats.totalFormations}
          />
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent activity */}
        <div className="lg:col-span-2 bg-[#111111] border border-[#2A2A2A] rounded-xl">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#2A2A2A]">
            <h2 className="text-sm font-semibold text-white">Activite recente</h2>
            <span className="text-xs text-[#666666]">{recentActivity.length} evenements</span>
          </div>
          <div className="divide-y divide-[#1A1A1A]">
            {loading ? (
              <div className="px-5 py-8 text-center text-[#666666] text-sm">Chargement...</div>
            ) : recentActivity.length === 0 ? (
              <div className="px-5 py-8 text-center text-[#666666] text-sm">Aucune activite recente</div>
            ) : (
              recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center gap-4 px-5 py-3 hover:bg-[#1A1A1A] transition-colors"
                >
                  <div
                    className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                      activity.type === 'payment' && 'bg-emerald-500/10 text-emerald-400',
                      activity.type === 'user' && 'bg-blue-500/10 text-blue-400',
                      activity.type === 'formation' && 'bg-[#D4A532]/10 text-[#D4A532]',
                    )}
                  >
                    {activity.type === 'payment' && <CreditCard className="w-4 h-4" />}
                    {activity.type === 'user' && <UserPlus className="w-4 h-4" />}
                    {activity.type === 'formation' && <GraduationCap className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{activity.label}</p>
                    <p className="text-xs text-[#666666]">{activity.detail}</p>
                  </div>
                  <span className="text-xs text-[#666666] shrink-0">
                    {formatDate(activity.date)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div className="bg-[#111111] border border-[#2A2A2A] rounded-xl">
          <div className="px-5 py-4 border-b border-[#2A2A2A]">
            <h2 className="text-sm font-semibold text-white">Actions rapides</h2>
          </div>
          <div className="p-4 space-y-2">
            {QUICK_ACTIONS.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg',
                  'bg-[#0A0A0A] border border-[#2A2A2A]',
                  'text-[#A0A0A0] hover:text-[#D4A532] hover:border-[#D4A532]/30',
                  'transition-all duration-150 group',
                )}
              >
                <span className="text-[#666666] group-hover:text-[#D4A532] transition-colors">
                  {action.icon}
                </span>
                <span className="flex-1 text-sm">{action.label}</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
