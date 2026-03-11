'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CreditCard,
  Bitcoin,
  Check,
  Shield,
  Lock,
  Zap,
  Crown,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { PLANS } from '@/lib/stripe/plans';
import { fadeInUp, staggerContainer, scaleIn } from '@/lib/animations/variants';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { SubscriptionPlan } from '@/types/subscription';

/* ------------------------------------------------------------------ */
/*  Payment method tabs                                                */
/* ------------------------------------------------------------------ */
type PaymentTab = 'card' | 'btc' | 'sol';

const PAYMENT_TABS: { key: PaymentTab; label: string; icon: React.ReactNode }[] = [
  { key: 'card', label: 'Carte bancaire', icon: <CreditCard size={16} /> },
  { key: 'btc', label: 'Bitcoin (BTC)', icon: <Bitcoin size={16} /> },
  {
    key: 'sol',
    label: 'Solana (SOL)',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
        <path d="M4.5 18.75l3-3h12l-3 3h-12zm0-6.75l3-3h12l-3 3h-12zm15-3.75l-3 3h-12l3-3h12z" />
      </svg>
    ),
  },
];

/* ------------------------------------------------------------------ */
/*  PricingCard                                                        */
/* ------------------------------------------------------------------ */
function PricingCard({
  plan,
  paymentMethod,
  delay,
}: {
  plan: SubscriptionPlan;
  paymentMethod: PaymentTab;
  delay: number;
}) {
  const isPopular = plan.is_popular;

  // Simulate crypto pricing
  const displayPrice = () => {
    if (paymentMethod === 'btc') {
      return `~${(plan.price / 60000).toFixed(5)} BTC`;
    }
    if (paymentMethod === 'sol') {
      return `~${(plan.price / 130).toFixed(2)} SOL`;
    }
    return `${plan.price}\u00A0\u20AC`;
  };

  return (
    <motion.div
      variants={scaleIn}
      transition={{ delay }}
      className={cn(
        'relative flex flex-col rounded-2xl border p-6 lg:p-8 transition-all duration-300',
        isPopular
          ? 'bg-gradient-to-b from-[#D4A532]/10 via-[#111111] to-[#111111] border-[#D4A532]/50 shadow-[0_0_40px_rgba(212,165,50,0.15)]'
          : 'bg-[#111111] border-[#2A2A2A] hover:border-[#D4A532]/30 hover:shadow-[0_0_25px_rgba(212,165,50,0.1)]'
      )}
    >
      {/* Popular badge */}
      {isPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge variant="premium" className="px-4 py-1 text-xs font-bold shadow-lg">
            <Crown size={12} className="mr-1" />
            Plus populaire
          </Badge>
        </div>
      )}

      {/* Plan name */}
      <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-white mt-2">
        {plan.name}
      </h3>

      {/* Price */}
      <div className="mt-4 mb-6">
        <span className="text-3xl font-bold text-[#D4A532] font-[family-name:var(--font-display)]">
          {displayPrice()}
        </span>
        <span className="text-sm text-[#666666] font-[family-name:var(--font-body)] ml-2">
          {plan.interval === 'month' ? '/ mois' : 'paiement unique'}
        </span>
      </div>

      {/* Features */}
      <ul className="flex-1 space-y-3 mb-8">
        {plan.features.map((feature, i) => (
          <li
            key={i}
            className="flex items-start gap-2.5 text-sm text-[#A0A0A0] font-[family-name:var(--font-body)]"
          >
            <Check
              size={16}
              className={cn(
                'shrink-0 mt-0.5',
                isPopular ? 'text-[#D4A532]' : 'text-[#666666]'
              )}
            />
            {feature}
          </li>
        ))}
      </ul>

      {/* CTA */}
      <Button
        variant={isPopular ? 'primary' : 'secondary'}
        size="lg"
        className="w-full"
      >
        Choisir cette offre
      </Button>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function PremiumPage() {
  const [paymentMethod, setPaymentMethod] = useState<PaymentTab>('card');

  return (
    <div className="space-y-12 max-w-6xl mx-auto">
      {/* Header */}
      <motion.div
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        className="text-center"
      >
        <h1 className="font-[family-name:var(--font-display)] text-3xl md:text-4xl font-bold text-white">
          Choisissez votre{' '}
          <span className="bg-gradient-to-r from-[#D4A532] to-[#E8C547] bg-clip-text text-transparent">
            formule
          </span>
        </h1>
        <p className="text-[#A0A0A0] text-sm font-[family-name:var(--font-body)] mt-3 max-w-lg mx-auto">
          Investissez dans votre savoir. Acces illimite aux formations, masterclass
          et coaching selon votre formule.
        </p>
      </motion.div>

      {/* Payment method selector */}
      <motion.div
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.1 }}
        className="flex justify-center"
      >
        <div className="flex items-center gap-1 p-1 bg-[#111111] rounded-xl border border-[#2A2A2A]">
          {PAYMENT_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setPaymentMethod(tab.key)}
              className={cn(
                'flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 font-[family-name:var(--font-body)]',
                paymentMethod === tab.key
                  ? 'bg-[#D4A532]/15 text-[#E8C547] border border-[#D4A532]/30'
                  : 'text-[#A0A0A0] hover:text-white hover:bg-white/5 border border-transparent'
              )}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Pricing grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={paymentMethod}
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          exit={{ opacity: 0 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6"
        >
          {PLANS.map((plan, i) => (
            <PricingCard
              key={plan.id}
              plan={plan}
              paymentMethod={paymentMethod}
              delay={i * 0.08}
            />
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Footer: trust badges */}
      <motion.div
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.5 }}
        className="text-center space-y-6"
      >
        <p className="text-[#666666] text-sm font-[family-name:var(--font-body)]">
          Sans engagement &mdash; Annulation a tout moment
        </p>

        <div className="flex items-center justify-center gap-8">
          <div className="flex items-center gap-2 text-[#666666]">
            <Shield size={18} />
            <span className="text-xs font-[family-name:var(--font-body)]">
              Paiement securise
            </span>
          </div>
          <div className="flex items-center gap-2 text-[#666666]">
            <Lock size={18} />
            <span className="text-xs font-[family-name:var(--font-body)]">
              SSL chiffre
            </span>
          </div>
          <div className="flex items-center gap-2 text-[#666666]">
            <Zap size={18} />
            <span className="text-xs font-[family-name:var(--font-body)]">
              Acces instantane
            </span>
          </div>
        </div>

        {/* Payment icons */}
        <div className="flex items-center justify-center gap-4 opacity-40">
          <div className="w-10 h-6 rounded bg-[#1A1A1A] border border-[#2A2A2A] flex items-center justify-center">
            <span className="text-[8px] text-[#A0A0A0] font-bold">VISA</span>
          </div>
          <div className="w-10 h-6 rounded bg-[#1A1A1A] border border-[#2A2A2A] flex items-center justify-center">
            <span className="text-[8px] text-[#A0A0A0] font-bold">MC</span>
          </div>
          <div className="w-10 h-6 rounded bg-[#1A1A1A] border border-[#2A2A2A] flex items-center justify-center">
            <span className="text-[8px] text-[#A0A0A0] font-bold">BTC</span>
          </div>
          <div className="w-10 h-6 rounded bg-[#1A1A1A] border border-[#2A2A2A] flex items-center justify-center">
            <span className="text-[8px] text-[#A0A0A0] font-bold">SOL</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
