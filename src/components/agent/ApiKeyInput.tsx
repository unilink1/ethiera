'use client';

import { useState, useCallback } from 'react';
import { Eye, EyeOff, Copy, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface ApiKeyInputProps {
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
}

export function ApiKeyInput({
  value = '',
  onChange,
  label = 'Cle API',
  placeholder = 'sk-...',
  className,
}: ApiKeyInputProps) {
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API not available
    }
  }, [value]);

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label className="text-sm font-medium text-[#A0A0A0] font-[family-name:var(--font-body)]">
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          className={cn(
            'w-full h-10 pl-4 pr-20 rounded-lg',
            'bg-white/5 backdrop-blur-sm',
            'border border-[#2A2A2A]',
            'text-white placeholder:text-[#555555]',
            'font-[family-name:var(--font-body)] text-sm font-mono',
            'transition-all duration-200 ease-out',
            'focus:outline-none focus:border-[#D4A532] focus:ring-1 focus:ring-[#D4A532]/30',
            'focus:shadow-[0_0_15px_rgba(212,165,50,0.1)]',
            'hover:border-[#3A3A3A]',
          )}
        />

        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            className="p-1.5 rounded-md text-[#A0A0A0] hover:text-[#D4A532] hover:bg-white/5 transition-colors duration-150"
            aria-label="Copier la cle"
          >
            {copied ? (
              <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="p-1.5 rounded-md text-[#A0A0A0] hover:text-[#D4A532] hover:bg-white/5 transition-colors duration-150"
            aria-label={show ? 'Masquer' : 'Afficher'}
          >
            {show ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
