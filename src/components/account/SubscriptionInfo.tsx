'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { fadeInUp } from '@/lib/animations/variants';

interface SubscriptionInfoProps {
  planName: string | null;
  status: string;
  onManage?: () => void;
  className?: string;
}

const statusLabels: Record<string, string> = {
  active: 'Actif',
  trialing: 'Essai',
  past_due: 'Impaye',
  canceled: 'Annule',
  inactive: 'Inactif',
};

const statusVariants: Record<string, 'premium' | 'free' | 'new'> = {
  active: 'premium',
  trialing: 'new',
  past_due: 'free',
  canceled: 'free',
  inactive: 'free',
};

export function SubscriptionInfo({
  planName,
  status,
  onManage,
  className,
}: SubscriptionInfoProps) {
  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className={cn(
        'rounded-xl bg-[#111111] border border-[#2A2A2A] p-6',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[#A0A0A0] font-[family-name:var(--font-body)] mb-1">
            Abonnement actuel
          </p>
          <h3 className="text-lg font-semibold text-white font-[family-name:var(--font-display)]">
            {planName ?? 'Aucun abonnement'}
          </h3>
        </div>

        <Badge
          variant={statusVariants[status] ?? 'free'}
          dot
        >
          {statusLabels[status] ?? status}
        </Badge>
      </div>

      <div className="mt-5">
        <Button
          variant="secondary"
          size="md"
          onClick={onManage}
        >
          Gerer l&apos;abonnement
        </Button>
      </div>
    </motion.div>
  );
}
