'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Plus, User } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface AccountProfile {
  id: string;
  name: string;
  avatarUrl?: string | null;
}

interface AccountSwitcherProps {
  profiles: AccountProfile[];
  activeProfileId: string;
  onSwitch?: (profileId: string) => void;
  onAddProfile?: () => void;
  className?: string;
}

export function AccountSwitcher({
  profiles,
  activeProfileId,
  onSwitch,
  onAddProfile,
  className,
}: AccountSwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeProfile = profiles.find((p) => p.id === activeProfileId);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex items-center gap-3 rounded-lg px-3 py-2 w-full',
          'bg-white/5 border border-[#2A2A2A]',
          'hover:border-[#3A3A3A] transition-colors duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A532]/50',
        )}
      >
        <div className="h-8 w-8 rounded-full overflow-hidden bg-white/5 border border-[#2A2A2A] shrink-0">
          {activeProfile?.avatarUrl ? (
            <img
              src={activeProfile.avatarUrl}
              alt={activeProfile.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center">
              <User className="h-4 w-4 text-[#555555]" />
            </div>
          )}
        </div>
        <span className="flex-1 text-left text-sm text-white font-[family-name:var(--font-body)] truncate">
          {activeProfile?.name ?? 'Compte'}
        </span>
        <ChevronDown
          className={cn(
            'h-4 w-4 text-[#A0A0A0] transition-transform duration-200',
            open && 'rotate-180',
          )}
        />
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className={cn(
              'absolute left-0 right-0 top-full mt-1 z-50',
              'rounded-lg bg-[#111111] border border-[#2A2A2A]',
              'shadow-[0_10px_40px_rgba(0,0,0,0.5)]',
              'overflow-hidden',
            )}
          >
            {profiles.map((profile) => {
              const isActive = profile.id === activeProfileId;

              return (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => {
                    onSwitch?.(profile.id);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 w-full',
                    'text-left transition-colors duration-150',
                    isActive
                      ? 'bg-[#D4A532]/10 text-[#D4A532]'
                      : 'text-[#A0A0A0] hover:bg-white/5 hover:text-white',
                  )}
                >
                  <div className="h-7 w-7 rounded-full overflow-hidden bg-white/5 border border-[#2A2A2A] shrink-0">
                    {profile.avatarUrl ? (
                      <img
                        src={profile.avatarUrl}
                        alt={profile.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center">
                        <User className="h-3.5 w-3.5 text-[#555555]" />
                      </div>
                    )}
                  </div>
                  <span className="text-sm font-[family-name:var(--font-body)] truncate">
                    {profile.name}
                  </span>
                </button>
              );
            })}

            {/* Add profile */}
            <button
              type="button"
              onClick={() => {
                onAddProfile?.();
                setOpen(false);
              }}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 w-full',
                'text-left border-t border-[#2A2A2A]',
                'text-[#A0A0A0] hover:bg-white/5 hover:text-[#D4A532]',
                'transition-colors duration-150',
              )}
            >
              <div className="h-7 w-7 rounded-full border border-dashed border-[#2A2A2A] flex items-center justify-center shrink-0">
                <Plus className="h-3.5 w-3.5" />
              </div>
              <span className="text-sm font-[family-name:var(--font-body)]">
                Ajouter un profil
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
