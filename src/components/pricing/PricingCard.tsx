'use client';

import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { formatPrice } from '@/lib/utils/format';
import { Button } from '@/components/ui/Button';
import type { SubscriptionPlan } from '@/types/subscription';
import { fadeInUp } from '@/lib/animations/variants';

interface PricingCardProps {
  plan: SubscriptionPlan;
  onSelect?: (plan: SubscriptionPlan) => void;
  className?: string;
}

export function PricingCard({ plan, onSelect, className }: PricingCardProps) {
  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      whileHover={{
        scale: 1.02,
        boxShadow: plan.is_popular
          ? '0 0 40px rgba(212, 165, 50, 0.3)'
          : '0 0 25px rgba(212, 165, 50, 0.15)',
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={cn(
        'relative flex flex-col rounded-2xl p-6',
        'bg-[#111111] border transition-shadow duration-300',
        plan.is_popular
          ? 'border-[#D4A532] shadow-[0_0_25px_rgba(212,165,50,0.2)]'
          : 'border-[#2A2A2A]',
        className,
      )}
    >
      {/* Popular badge */}
      {plan.is_popular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="inline-block px-4 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-[#D4A532] to-[#E8C547] text-[#0A0A0A] font-[family-name:var(--font-body)]">
            Plus populaire
          </span>
        </div>
      )}

      {/* Plan name */}
      <h3 className="text-lg font-semibold text-white font-[family-name:var(--font-display)]">
        {plan.name}
      </h3>

      {/* Price */}
      <div className="mt-4 flex items-baseline gap-1">
        <span className="text-4xl font-bold text-[#D4A532] font-[family-name:var(--font-display)]">
          {formatPrice(plan.price, plan.currency)}
        </span>
        <span className="text-sm text-[#A0A0A0] font-[family-name:var(--font-body)]">
          {plan.interval === 'month' ? '/mois' : ' unique'}
        </span>
      </div>

      {/* Features */}
      <ul className="mt-6 flex-1 space-y-3">
        {plan.features.map((feature) => (
          <li
            key={feature}
            className="flex items-start gap-2.5 text-sm text-[#A0A0A0] font-[family-name:var(--font-body)]"
          >
            <Check className="h-4 w-4 shrink-0 mt-0.5 text-[#D4A532]" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {/* CTA */}
      <div className="mt-8">
        <Button
          variant={plan.is_popular ? 'primary' : 'secondary'}
          size="lg"
          className="w-full"
          onClick={() => onSelect?.(plan)}
        >
          Choisir cette offre
        </Button>
      </div>
    </motion.div>
  );
}
