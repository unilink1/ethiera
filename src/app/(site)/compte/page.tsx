'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  CreditCard,
  Settings,
  Save,
  Bell,
  BellOff,
  Key,
  Eye,
  EyeOff,
  Crown,
  LogOut,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { createClient } from '@/lib/supabase/client';
import { PLANS } from '@/lib/stripe/plans';
import { fadeInUp, staggerContainer } from '@/lib/animations/variants';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import type { Profile } from '@/types/user';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
type Tab = 'profil' | 'abonnement' | 'preferences';

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: 'profil', label: 'Profil', icon: <User size={16} /> },
  { key: 'abonnement', label: 'Abonnement', icon: <CreditCard size={16} /> },
  { key: 'preferences', label: 'Preferences', icon: <Settings size={16} /> },
];

/* ------------------------------------------------------------------ */
/*  Profile Tab                                                        */
/* ------------------------------------------------------------------ */
function ProfileTab({
  profile,
  email,
  onSave,
  saving,
}: {
  profile: Profile | null;
  email: string;
  onSave: (name: string) => void;
  saving: boolean;
}) {
  const [name, setName] = useState(profile?.full_name ?? '');
  const [saved, setSaved] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave(name);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <motion.form
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      onSubmit={handleSubmit}
      className="space-y-6 max-w-lg"
    >
      <motion.div variants={fadeInUp}>
        <Input
          label="Nom complet"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Votre nom"
        />
      </motion.div>

      <motion.div variants={fadeInUp}>
        <Input
          label="Email"
          value={email}
          disabled
          hint="L'email ne peut pas etre modifie."
        />
      </motion.div>

      <motion.div variants={fadeInUp}>
        <Input
          label="Code de parrainage"
          value={profile?.referral_code ?? ''}
          disabled
          hint="Partagez ce code pour parrainer vos proches."
        />
      </motion.div>

      <motion.div variants={fadeInUp} className="flex items-center gap-3">
        <Button
          type="submit"
          loading={saving}
          icon={saved ? <CheckCircle2 size={16} /> : <Save size={16} />}
        >
          {saved ? 'Enregistre' : 'Enregistrer'}
        </Button>
      </motion.div>
    </motion.form>
  );
}

/* ------------------------------------------------------------------ */
/*  Subscription Tab                                                   */
/* ------------------------------------------------------------------ */
function SubscriptionTab({ profile }: { profile: Profile | null }) {
  const currentPlan = PLANS.find((p) => p.id === profile?.subscription_plan);
  const router = useRouter();

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="space-y-6 max-w-lg"
    >
      {/* Current plan */}
      <motion.div
        variants={fadeInUp}
        className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-white font-[family-name:var(--font-display)] text-lg font-semibold">
            Votre abonnement
          </h3>
          <Badge
            variant={
              profile?.subscription_status === 'active' ? 'premium' : 'free'
            }
            dot
          >
            {profile?.subscription_status === 'active' ? 'Actif' : 'Inactif'}
          </Badge>
        </div>

        {currentPlan ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Crown size={20} className="text-[#D4A532]" />
              <div>
                <p className="text-white font-semibold font-[family-name:var(--font-body)]">
                  {currentPlan.name}
                </p>
                <p className="text-sm text-[#666666] font-[family-name:var(--font-body)]">
                  {currentPlan.price}&nbsp;&euro;
                  {currentPlan.interval === 'month' ? ' / mois' : ' (unique)'}
                </p>
              </div>
            </div>

            <ul className="space-y-2">
              {currentPlan.features.map((f, i) => (
                <li
                  key={i}
                  className="flex items-center gap-2 text-sm text-[#A0A0A0] font-[family-name:var(--font-body)]"
                >
                  <CheckCircle2 size={14} className="text-[#D4A532] shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="py-4 text-center">
            <p className="text-[#666666] font-[family-name:var(--font-body)] text-sm">
              Aucun abonnement actif.
            </p>
          </div>
        )}

        <div className="flex items-center gap-3 pt-2">
          <Button
            variant={currentPlan ? 'secondary' : 'primary'}
            onClick={() => router.push('/premium')}
          >
            {currentPlan ? 'Gerer mon abonnement' : 'Choisir une formule'}
          </Button>
        </div>
      </motion.div>

      {/* Billing info */}
      <motion.div
        variants={fadeInUp}
        className="text-xs text-[#666666] font-[family-name:var(--font-body)]"
      >
        <p>
          Votre prochain paiement sera preleve automatiquement. Vous pouvez
          annuler a tout moment.
        </p>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Preferences Tab                                                    */
/* ------------------------------------------------------------------ */
function PreferencesTab({
  profile,
  onSaveApiKey,
  saving,
}: {
  profile: Profile | null;
  onSaveApiKey: (key: string) => void;
  saving: boolean;
}) {
  const [notifications, setNotifications] = useState(true);
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleSaveKey() {
    onSaveApiKey(apiKey);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="space-y-8 max-w-lg"
    >
      {/* Notifications */}
      <motion.div variants={fadeInUp} className="space-y-4">
        <h3 className="text-white font-[family-name:var(--font-display)] text-base font-semibold">
          Notifications
        </h3>
        <button
          onClick={() => setNotifications(!notifications)}
          className={cn(
            'w-full flex items-center justify-between p-4 rounded-xl border transition-all duration-200',
            notifications
              ? 'bg-[#D4A532]/5 border-[#D4A532]/30'
              : 'bg-[#111111] border-[#2A2A2A]'
          )}
        >
          <div className="flex items-center gap-3">
            {notifications ? (
              <Bell size={18} className="text-[#D4A532]" />
            ) : (
              <BellOff size={18} className="text-[#666666]" />
            )}
            <div className="text-left">
              <p className="text-sm text-white font-[family-name:var(--font-body)]">
                Notifications par email
              </p>
              <p className="text-xs text-[#666666] font-[family-name:var(--font-body)]">
                Recevez les nouveautes et rappels
              </p>
            </div>
          </div>
          {/* Toggle */}
          <div
            className={cn(
              'w-11 h-6 rounded-full relative transition-colors duration-200',
              notifications ? 'bg-[#D4A532]' : 'bg-[#2A2A2A]'
            )}
          >
            <motion.div
              className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm"
              animate={{ left: notifications ? '22px' : '2px' }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            />
          </div>
        </button>
      </motion.div>

      {/* API Key */}
      <motion.div variants={fadeInUp} className="space-y-4">
        <h3 className="text-white font-[family-name:var(--font-display)] text-base font-semibold">
          Cle API
        </h3>
        <p className="text-xs text-[#666666] font-[family-name:var(--font-body)]">
          Votre cle API pour les integrations externes. Ne la partagez avec
          personne.
        </p>

        <div className="relative">
          <Input
            type={showApiKey ? 'text' : 'password'}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-..."
            icon={<Key size={16} />}
          />
          <button
            type="button"
            onClick={() => setShowApiKey(!showApiKey)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#A0A0A0] transition-colors"
          >
            {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <Button
          variant="secondary"
          size="sm"
          loading={saving}
          icon={saved ? <CheckCircle2 size={14} /> : <Save size={14} />}
          onClick={handleSaveKey}
        >
          {saved ? 'Cle enregistree' : 'Enregistrer la cle'}
        </Button>
      </motion.div>

      {/* Danger zone */}
      <motion.div variants={fadeInUp} className="space-y-4 pt-4 border-t border-[#2A2A2A]">
        <h3 className="text-red-400 font-[family-name:var(--font-display)] text-base font-semibold">
          Zone de danger
        </h3>
        <Button
          variant="ghost"
          size="sm"
          icon={<LogOut size={14} />}
          className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
          onClick={async () => {
            const supabase = createClient();
            await supabase.auth.signOut();
            window.location.href = '/login';
          }}
        >
          Se deconnecter
        </Button>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function ComptePage() {
  const [activeTab, setActiveTab] = useState<Tab>('profil');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setLoading(false);
          return;
        }

        setEmail(user.email ?? '');

        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (data) setProfile(data);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  async function handleSaveName(name: string) {
    setSaving(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('profiles')
          .update({ full_name: name })
          .eq('id', user.id);
        setProfile((prev) => (prev ? { ...prev, full_name: name } : prev));
      }
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveApiKey(key: string) {
    setSaving(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('profiles')
          .update({ encrypted_api_key: key })
          .eq('id', user.id);
      }
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div variants={fadeInUp} initial="hidden" animate="visible">
        <h1 className="font-[family-name:var(--font-display)] text-2xl md:text-3xl font-bold text-white">
          Mon compte
        </h1>
        <p className="text-[#A0A0A0] text-sm font-[family-name:var(--font-body)] mt-2">
          Gerez votre profil, abonnement et preferences.
        </p>
      </motion.div>

      {/* Tabs */}
      <motion.div
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.1 }}
        className="flex items-center gap-1 p-1 bg-[#111111] rounded-xl border border-[#2A2A2A] w-fit"
      >
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 font-[family-name:var(--font-body)]',
              activeTab === tab.key
                ? 'bg-[#D4A532]/15 text-[#E8C547] border border-[#D4A532]/30'
                : 'text-[#A0A0A0] hover:text-white hover:bg-white/5 border border-transparent'
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </motion.div>

      {/* Tab content */}
      {loading ? (
        <div className="space-y-4 max-w-lg">
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-32 rounded-lg" />
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'profil' && (
              <ProfileTab
                profile={profile}
                email={email}
                onSave={handleSaveName}
                saving={saving}
              />
            )}
            {activeTab === 'abonnement' && (
              <SubscriptionTab profile={profile} />
            )}
            {activeTab === 'preferences' && (
              <PreferencesTab
                profile={profile}
                onSaveApiKey={handleSaveApiKey}
                saving={saving}
              />
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
