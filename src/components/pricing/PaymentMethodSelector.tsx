'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Bitcoin, Coins } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { PaymentMethod } from '@/types/subscription';

interface PaymentMethodSelectorProps {
  value?: PaymentMethod;
  onChange?: (method: PaymentMethod) => void;
  className?: string;
}

const methods: { id: PaymentMethod; label: string; icon: typeof CreditCard }[] = [
  { id: 'stripe', label: 'CB', icon: CreditCard },
  { id: 'btc', label: 'BTC', icon: Bitcoin },
  { id: 'sol', label: 'SOL', icon: Coins },
];

export function PaymentMethodSelector({
  value,
  onChange,
  className,
}: PaymentMethodSelectorProps) {
  const [selected, setSelected] = useState<PaymentMethod>(value ?? 'stripe');

  const activeMethod = value ?? selected;

  function handleSelect(method: PaymentMethod) {
    setSelected(method);
    onChange?.(method);
  }

  return (
    <div
      className={cn(
        'relative flex items-center gap-0 rounded-lg bg-white/5 border border-[#2A2A2A] p-1',
        className,
      )}
    >
      {methods.map((method) => {
        const Icon = method.icon;
        const isActive = activeMethod === method.id;

        return (
          <button
            key={method.id}
            type="button"
            onClick={() => handleSelect(method.id)}
            className={cn(
              'relative flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-md',
              'text-sm font-medium font-[family-name:var(--font-body)]',
              'transition-colors duration-200',
              isActive ? 'text-[#D4A532]' : 'text-[#A0A0A0] hover:text-white',
            )}
          >
            {isActive && (
              <motion.div
                layoutId="payment-tab-indicator"
                className="absolute inset-0 rounded-md bg-[#D4A532]/10 border border-[#D4A532]/30"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              <Icon className="h-4 w-4" />
              {method.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
