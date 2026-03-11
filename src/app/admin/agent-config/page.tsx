"use client";

import { useEffect, useState, useCallback } from "react";
import { Save, Loader2, Bot, Shield } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button, Textarea, Input } from "@/components/ui";
import { cn } from "@/lib/utils/cn";
import { PLANS } from "@/lib/stripe/plans";

interface AgentConfig {
  system_prompt: string;
  enabled_plans: string[];
  max_messages_per_day: number;
  model: string;
}

const DEFAULT_CONFIG: AgentConfig = {
  system_prompt: "",
  enabled_plans: ["formations-avancees", "masterclass", "expertise", "coaching-ultime"],
  max_messages_per_day: 50,
  model: "gpt-4o-mini",
};

export default function AdminAgentConfigPage() {
  const supabase = createClient();
  const [config, setConfig] = useState<AgentConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fetchConfig = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("site_config")
      .select("value")
      .eq("key", "agent_config")
      .single();

    if (data?.value) {
      try {
        const parsed =
          typeof data.value === "string" ? JSON.parse(data.value) : data.value;
        setConfig({ ...DEFAULT_CONFIG, ...parsed });
      } catch {
        setConfig(DEFAULT_CONFIG);
      }
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  async function handleSave() {
    setSaving(true);
    setSaved(false);

    await supabase.from("site_config").upsert(
      {
        key: "agent_config",
        value: config,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  function togglePlan(planId: string) {
    setConfig((prev) => ({
      ...prev,
      enabled_plans: prev.enabled_plans.includes(planId)
        ? prev.enabled_plans.filter((p) => p !== planId)
        : [...prev.enabled_plans, planId],
    }));
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4A532]" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-[#D4A532]/10 flex items-center justify-center">
          <Bot className="h-5 w-5 text-[#D4A532]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white font-[family-name:var(--font-display)]">
            Configuration de l&apos;Agent IA
          </h1>
          <p className="text-sm text-[#A0A0A0]">
            Personnalise le comportement de l&apos;assistant pedagogique
          </p>
        </div>
      </div>

      <div className="space-y-8">
        {/* System Prompt */}
        <div className="p-6 rounded-xl bg-[#111] border border-[#2A2A2A]">
          <h2 className="text-sm font-semibold text-white mb-1">
            Prompt systeme personnalise
          </h2>
          <p className="text-xs text-[#666] mb-4">
            Ce texte sera ajoute au prompt systeme par defaut. Laisse vide pour
            utiliser le prompt par defaut.
          </p>
          <Textarea
            value={config.system_prompt}
            onChange={(e) =>
              setConfig((prev) => ({ ...prev, system_prompt: e.target.value }))
            }
            placeholder="Instructions supplementaires pour l'agent..."
            className="min-h-[200px] font-mono text-xs"
          />
        </div>

        {/* Plans */}
        <div className="p-6 rounded-xl bg-[#111] border border-[#2A2A2A]">
          <div className="flex items-center gap-2 mb-4">
            <Shield size={16} className="text-[#D4A532]" />
            <h2 className="text-sm font-semibold text-white">
              Plans autorises
            </h2>
          </div>
          <p className="text-xs text-[#666] mb-4">
            Selectionne les plans qui ont acces a l&apos;agent IA.
          </p>
          <div className="space-y-2">
            {PLANS.map((plan) => (
              <label
                key={plan.id}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors",
                  config.enabled_plans.includes(plan.id)
                    ? "bg-[#D4A532]/5 border-[#D4A532]/30"
                    : "bg-transparent border-[#2A2A2A] hover:border-[#3A3A3A]"
                )}
              >
                <input
                  type="checkbox"
                  checked={config.enabled_plans.includes(plan.id)}
                  onChange={() => togglePlan(plan.id)}
                  className="w-4 h-4 rounded accent-[#D4A532]"
                />
                <div>
                  <span className="text-sm text-white">{plan.name}</span>
                  <span className="text-xs text-[#A0A0A0] ml-2">
                    {plan.price}&euro;/{plan.interval === "month" ? "mois" : "unique"}
                  </span>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Model & Limits */}
        <div className="p-6 rounded-xl bg-[#111] border border-[#2A2A2A]">
          <h2 className="text-sm font-semibold text-white mb-4">
            Parametres techniques
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Modele LLM"
              value={config.model}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, model: e.target.value }))
              }
              placeholder="gpt-4o-mini"
            />
            <Input
              label="Messages max / jour"
              type="number"
              value={config.max_messages_per_day.toString()}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  max_messages_per_day: parseInt(e.target.value) || 50,
                }))
              }
            />
          </div>
        </div>

        {/* Save */}
        <div className="flex items-center justify-end gap-4">
          {saved && (
            <span className="text-sm text-emerald-400">
              Configuration sauvegardee
            </span>
          )}
          <Button
            onClick={handleSave}
            loading={saving}
            icon={<Save size={14} />}
            size="lg"
          >
            Sauvegarder
          </Button>
        </div>
      </div>
    </div>
  );
}
