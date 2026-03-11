'use client';

import { motion } from 'framer-motion';
import { Copy, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useState, useCallback } from 'react';
import { cn } from '@/lib/utils/cn';
import { fadeInUp } from '@/lib/animations/variants';

type CryptoStatus = 'pending' | 'confirmed' | 'failed';

interface CryptoPaymentProps {
  currency: 'BTC' | 'SOL';
  walletAddress: string;
  amount: string;
  status?: CryptoStatus;
  className?: string;
}

const statusConfig: Record<CryptoStatus, { label: string; icon: typeof Clock; color: string }> = {
  pending: { label: 'En attente', icon: Clock, color: 'text-yellow-400' },
  confirmed: { label: 'Confirme', icon: CheckCircle, color: 'text-emerald-400' },
  failed: { label: 'Echoue', icon: AlertCircle, color: 'text-red-400' },
};

function truncateAddress(address: string): string {
  if (address.length <= 16) return address;
  return `${address.slice(0, 8)}...${address.slice(-8)}`;
}

export function CryptoPayment({
  currency,
  walletAddress,
  amount,
  status = 'pending',
  className,
}: CryptoPaymentProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(walletAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API not available
    }
  }, [walletAddress]);

  const statusInfo = statusConfig[status];
  const StatusIcon = statusInfo.icon;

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
      {/* QR Code placeholder */}
      <div className="mx-auto w-48 h-48 rounded-lg bg-white/5 border border-[#2A2A2A] flex items-center justify-center mb-6">
        <span className="text-xs text-[#555555] font-[family-name:var(--font-body)]">
          QR Code
        </span>
      </div>

      {/* Amount */}
      <div className="text-center mb-6">
        <p className="text-sm text-[#A0A0A0] font-[family-name:var(--font-body)] mb-1">
          Montant a envoyer
        </p>
        <p className="text-2xl font-bold text-[#D4A532] font-[family-name:var(--font-display)]">
          {amount} {currency}
        </p>
      </div>

      {/* Wallet address */}
      <div className="flex items-center gap-2 rounded-lg bg-white/5 border border-[#2A2A2A] px-4 py-3">
        <span className="flex-1 text-sm text-white font-mono truncate">
          {truncateAddress(walletAddress)}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 p-1.5 rounded-md text-[#A0A0A0] hover:text-[#D4A532] hover:bg-white/5 transition-colors duration-150"
          aria-label="Copier l'adresse"
        >
          {copied ? (
            <CheckCircle className="h-4 w-4 text-emerald-400" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Status */}
      <div className="mt-4 flex items-center justify-center gap-2">
        <StatusIcon className={cn('h-4 w-4', statusInfo.color)} />
        <span
          className={cn(
            'text-sm font-medium font-[family-name:var(--font-body)]',
            statusInfo.color,
          )}
        >
          {statusInfo.label}
        </span>
      </div>
    </motion.div>
  );
}
