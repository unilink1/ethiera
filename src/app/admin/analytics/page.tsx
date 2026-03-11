'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { formatPrice } from '@/lib/utils/format';
import { PLANS } from '@/lib/stripe/plans';
import { StatsCard } from '@/components/admin/StatsCard';
import {
  Eye,
  MousePointerClick,
  GraduationCap,
  Target,
  TrendingUp,
  Users,
  BarChart3,
  PieChart,
  Activity,
  Calendar,
} from 'lucide-react';

interface AnalyticsData {
  totalUsers: number;
  activeSubscriptions: number;
  totalFormations: number;
  completedPayments: number;
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData>({
    totalUsers: 0,
    activeSubscriptions: 0,
    totalFormations: 0,
    completedPayments: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalytics() {
      const supabase = createClient();

      const [usersRes, formationsRes, paymentsRes] = await Promise.all([
        supabase.from('profiles').select('id, subscription_status', { count: 'exact' }),
        supabase.from('formations').select('id, status', { count: 'exact' }),
        supabase.from('payments').select('id, status', { count: 'exact' }).eq('status', 'completed'),
      ]);

      const profiles = usersRes.data ?? [];
      setData({
        totalUsers: usersRes.count ?? 0,
        activeSubscriptions: profiles.filter((p) => p.subscription_status === 'active').length,
        totalFormations: formationsRes.count ?? 0,
        completedPayments: paymentsRes.count ?? 0,
      });

      setLoading(false);
    }
    fetchAnalytics();
  }, []);

  // Conversion rate (subscriptions / total users)
  const conversionRate = data.totalUsers > 0
    ? Math.round((data.activeSubscriptions / data.totalUsers) * 100)
    : 0;

  const stagger = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.06 } },
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-sm text-[#A0A0A0] mt-1">Metriques et performances de la plateforme</p>
      </div>

      {/* Top stats */}
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4"
      >
        <motion.div variants={fadeUp}>
          <StatsCard
            icon={<Eye className="w-5 h-5" />}
            label="Visiteurs"
            value={loading ? '...' : data.totalUsers}
            trend={{ value: 18, label: 'vs mois dernier' }}
          />
        </motion.div>
        <motion.div variants={fadeUp}>
          <StatsCard
            icon={<MousePointerClick className="w-5 h-5" />}
            label="Pages vues"
            value={loading ? '...' : '—'}
            trend={{ value: 12, label: 'vs mois dernier' }}
          />
        </motion.div>
        <motion.div variants={fadeUp}>
          <StatsCard
            icon={<GraduationCap className="w-5 h-5" />}
            label="Formations"
            value={loading ? '...' : data.totalFormations}
          />
        </motion.div>
        <motion.div variants={fadeUp}>
          <StatsCard
            icon={<Target className="w-5 h-5" />}
            label="Taux de completion"
            value={loading ? '...' : '—'}
          />
        </motion.div>
        <motion.div variants={fadeUp}>
          <StatsCard
            icon={<TrendingUp className="w-5 h-5" />}
            label="Taux de conversion"
            value={loading ? '...' : `${conversionRate}%`}
            trend={{ value: 5, label: 'vs mois dernier' }}
          />
        </motion.div>
      </motion.div>

      {/* Chart placeholders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Visitors chart */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <BarChart3 className="w-5 h-5 text-[#D4A532]" />
              <h2 className="text-sm font-semibold text-white">Visiteurs par jour</h2>
            </div>
            <select
              className={cn(
                'h-8 px-2 rounded-lg text-xs',
                'bg-[#0A0A0A] border border-[#2A2A2A] text-[#A0A0A0]',
                'focus:outline-none focus:border-[#D4A532]',
              )}
            >
              <option>7 derniers jours</option>
              <option>30 derniers jours</option>
              <option>90 derniers jours</option>
            </select>
          </div>
          <div className="flex items-end justify-between h-48 px-2 gap-1">
            {Array.from({ length: 14 }, (_, i) => {
              const height = 20 + Math.random() * 80;
              return (
                <div
                  key={i}
                  className="flex-1 bg-[#D4A532]/20 hover:bg-[#D4A532]/40 rounded-t transition-colors cursor-pointer"
                  style={{ height: `${height}%` }}
                  title={`Jour ${i + 1}`}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-between mt-3 px-2">
            <span className="text-[10px] text-[#666666]">Il y a 14 jours</span>
            <span className="text-[10px] text-[#666666]">Aujourd&apos;hui</span>
          </div>
        </motion.div>

        {/* Plans distribution */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <PieChart className="w-5 h-5 text-[#D4A532]" />
            <h2 className="text-sm font-semibold text-white">Repartition des plans</h2>
          </div>
          <div className="flex items-center justify-center h-48">
            <div className="relative w-40 h-40 rounded-full border-8 border-[#D4A532]/20 flex items-center justify-center">
              <div className="absolute inset-2 rounded-full border-4 border-[#D4A532]/40" />
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{data.activeSubscriptions}</p>
                <p className="text-xs text-[#A0A0A0]">abonnes</p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {PLANS.slice(0, 4).map((plan, i) => {
              const colors = ['bg-[#D4A532]', 'bg-emerald-400', 'bg-blue-400', 'bg-purple-400'];
              return (
                <div key={plan.id} className="flex items-center gap-2">
                  <span className={cn('w-2 h-2 rounded-full', colors[i])} />
                  <span className="text-xs text-[#A0A0A0] truncate">{plan.name}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Top formations */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Activity className="w-5 h-5 text-[#D4A532]" />
            <h2 className="text-sm font-semibold text-white">Top formations</h2>
          </div>
          <div className="space-y-4">
            {[
              { name: 'Donnees en temps reel', pct: 85 },
              { name: 'Analyse technique avancee', pct: 72 },
              { name: 'Gestion du risque', pct: 65 },
              { name: 'Psychologie du trading', pct: 58 },
              { name: 'Strategies de scalping', pct: 45 },
            ].map((item) => (
              <div key={item.name}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-[#A0A0A0] truncate">{item.name}</span>
                  <span className="text-xs text-[#666666] shrink-0 ml-2">{item.pct}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#1A1A1A]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#D4A532] to-[#E8C547]"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Completion rates */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Calendar className="w-5 h-5 text-[#D4A532]" />
            <h2 className="text-sm font-semibold text-white">Taux de completion</h2>
          </div>
          <div className="flex items-center justify-center h-48">
            <div className="text-center space-y-4">
              <div className="relative w-32 h-32 mx-auto">
                <svg className="w-32 h-32 -rotate-90" viewBox="0 0 128 128">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    fill="none"
                    stroke="#1A1A1A"
                    strokeWidth="8"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    fill="none"
                    stroke="#D4A532"
                    strokeWidth="8"
                    strokeDasharray={`${56 * 2 * Math.PI}`}
                    strokeDashoffset={`${56 * 2 * Math.PI * (1 - 0.68)}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">68%</span>
                </div>
              </div>
              <p className="text-xs text-[#A0A0A0]">Taux moyen de completion des formations</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-lg p-3 text-center">
              <p className="text-lg font-bold text-emerald-400">82%</p>
              <p className="text-[10px] text-[#666666]">Debutant</p>
            </div>
            <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-lg p-3 text-center">
              <p className="text-lg font-bold text-[#D4A532]">68%</p>
              <p className="text-[10px] text-[#666666]">Intermediaire</p>
            </div>
            <div className="bg-[#0A0A0A] border border-[#1A1A1A] rounded-lg p-3 text-center">
              <p className="text-lg font-bold text-purple-400">54%</p>
              <p className="text-[10px] text-[#666666]">Avance</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
