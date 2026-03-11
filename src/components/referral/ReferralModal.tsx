'use client';

import { useCallback, useState } from 'react';
import { Copy, Download, Share2, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

interface ReferralModalProps {
  open: boolean;
  onClose: () => void;
  referralCode: string;
  className?: string;
}

export function ReferralModal({
  open,
  onClose,
  referralCode,
  className,
}: ReferralModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API not available
    }
  }, [referralCode]);

  const handleShare = useCallback(async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'ETHIERA',
          text: `Rejoins ETHIERA avec mon code : ${referralCode}`,
        });
      } catch {
        // User cancelled or share not supported
      }
    }
  }, [referralCode]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Partage & Economise"
      className={className}
    >
      <div className="flex flex-col items-center">
        {/* QR Code placeholder */}
        <div className="w-48 h-48 rounded-xl bg-white/5 border border-[#2A2A2A] flex items-center justify-center mb-6">
          <span className="text-xs text-[#555555] font-[family-name:var(--font-body)]">
            QR Code
          </span>
        </div>

        {/* Referral code */}
        <p className="text-sm text-[#A0A0A0] font-[family-name:var(--font-body)] mb-2">
          Ton code de parrainage
        </p>
        <div className="flex items-center gap-2 rounded-lg bg-white/5 border border-[#2A2A2A] px-4 py-3 mb-6 w-full max-w-xs">
          <span className="flex-1 text-center text-lg font-bold tracking-widest text-[#D4A532] font-[family-name:var(--font-display)]">
            {referralCode}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="shrink-0 p-1.5 rounded-md text-[#A0A0A0] hover:text-[#D4A532] hover:bg-white/5 transition-colors duration-150"
            aria-label="Copier le code"
          >
            {copied ? (
              <CheckCircle className="h-4 w-4 text-emerald-400" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Actions */}
        <div className="flex gap-3 w-full max-w-xs">
          <Button
            variant="secondary"
            size="md"
            className="flex-1"
            icon={<Download className="h-4 w-4" />}
          >
            Telecharger
          </Button>
          <Button
            variant="primary"
            size="md"
            className="flex-1"
            icon={<Share2 className="h-4 w-4" />}
            onClick={handleShare}
          >
            Partager
          </Button>
        </div>
      </div>
    </Modal>
  );
}
