'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/Button';

interface PreferencesFormProps {
  defaultNotifications?: {
    email: boolean;
    push: boolean;
  };
  defaultApiKey?: string;
  onSubmit?: (values: {
    notifications: { email: boolean; push: boolean };
    apiKey: string;
  }) => void | Promise<void>;
  loading?: boolean;
  className?: string;
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between cursor-pointer group">
      <span className="text-sm text-[#A0A0A0] font-[family-name:var(--font-body)] group-hover:text-white transition-colors duration-150">
        {label}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors duration-200',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A532]/50',
          checked ? 'bg-[#D4A532]' : 'bg-[#2A2A2A]',
        )}
      >
        <span
          className={cn(
            'inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 mt-0.5',
            checked ? 'translate-x-[22px]' : 'translate-x-0.5',
          )}
        />
      </button>
    </label>
  );
}

export function PreferencesForm({
  defaultNotifications,
  defaultApiKey = '',
  onSubmit,
  loading = false,
  className,
}: PreferencesFormProps) {
  const [emailNotif, setEmailNotif] = useState(defaultNotifications?.email ?? true);
  const [pushNotif, setPushNotif] = useState(defaultNotifications?.push ?? true);
  const [apiKey, setApiKey] = useState(defaultApiKey);
  const [showKey, setShowKey] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit?.({
      notifications: { email: emailNotif, push: pushNotif },
      apiKey,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn('space-y-6', className)}
      noValidate
    >
      {/* Notification toggles */}
      <div className="space-y-4">
        <h4 className="text-sm font-semibold text-white font-[family-name:var(--font-display)]">
          Notifications
        </h4>
        <Toggle
          label="Notifications par email"
          checked={emailNotif}
          onChange={setEmailNotif}
        />
        <Toggle
          label="Notifications push"
          checked={pushNotif}
          onChange={setPushNotif}
        />
      </div>

      {/* API key */}
      <div className="space-y-2">
        <h4 className="text-sm font-semibold text-white font-[family-name:var(--font-display)]">
          Cle API
        </h4>
        <div className="relative">
          <input
            type={showKey ? 'text' : 'password'}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-..."
            className={cn(
              'w-full h-10 px-4 pr-10 rounded-lg',
              'bg-white/5 backdrop-blur-sm',
              'border border-[#2A2A2A]',
              'text-white placeholder:text-[#555555]',
              'font-[family-name:var(--font-body)] text-sm font-mono',
              'transition-all duration-200 ease-out',
              'focus:outline-none focus:border-[#D4A532] focus:ring-1 focus:ring-[#D4A532]/30',
              'hover:border-[#3A3A3A]',
            )}
          />
          <button
            type="button"
            onClick={() => setShowKey((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A0A0A0] hover:text-white transition-colors duration-150"
            aria-label={showKey ? 'Masquer' : 'Afficher'}
          >
            {showKey ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        loading={loading}
      >
        Sauvegarder
      </Button>
    </form>
  );
}
