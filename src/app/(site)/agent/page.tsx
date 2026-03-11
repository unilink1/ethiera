"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, AlertTriangle, Settings, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function AgentPage() {
  const { profile, loading: authLoading } = useAuth();
  const { isActive, loading: subLoading } = useSubscription();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const loading = authLoading || subLoading;
  const hasApiKey = !!profile?.encrypted_api_key;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend() {
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setSending(true);

    try {
      const apiMessages = messages
        .concat(userMessage)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Erreur inconnue");
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.content,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: `Erreur : ${err instanceof Error ? err.message : "Une erreur est survenue."}`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4A532]" />
      </div>
    );
  }

  // Subscription not active
  if (!isActive) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md"
        >
          <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-[#D4A532]/10 flex items-center justify-center">
            <AlertTriangle className="h-8 w-8 text-[#D4A532]" />
          </div>
          <h1 className="text-2xl font-bold text-white font-[family-name:var(--font-display)] mb-3">
            Abonnement requis
          </h1>
          <p className="text-[#A0A0A0] mb-6">
            L&apos;agent IA est disponible pour les abonnes actifs.
            Active ton abonnement pour acceder a cette fonctionnalite.
          </p>
          <Button onClick={() => (window.location.href = "/premium")}>
            Voir les offres
          </Button>
        </motion.div>
      </div>
    );
  }

  // API key not set
  if (!hasApiKey) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md"
        >
          <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-[#D4A532]/10 flex items-center justify-center">
            <Settings className="h-8 w-8 text-[#D4A532]" />
          </div>
          <h1 className="text-2xl font-bold text-white font-[family-name:var(--font-display)] mb-3">
            Cle API requise
          </h1>
          <p className="text-[#A0A0A0] mb-6">
            Configure ta cle API OpenAI dans les parametres de ton compte
            pour utiliser l&apos;agent IA.
          </p>
          <Button onClick={() => (window.location.href = "/compte")}>
            Parametres du compte
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D4A532] to-[#E8C547] flex items-center justify-center">
          <Bot className="h-5 w-5 text-black" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white font-[family-name:var(--font-display)]">
            Agent ETHIERA
          </h1>
          <p className="text-xs text-[#A0A0A0]">
            Ton assistant pedagogique personnel
          </p>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto rounded-xl border border-[#2A2A2A] bg-[#0D0D0D] p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Bot className="h-12 w-12 text-[#D4A532]/30 mb-4" />
            <p className="text-[#555] text-sm max-w-sm">
              Pose-moi une question sur tes formations, un concept a approfondir,
              ou demande-moi un exercice pratique.
            </p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={cn(
                "flex",
                msg.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={cn(
                  "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                  msg.role === "user"
                    ? "bg-[#D4A532] text-black rounded-br-md"
                    : "bg-[#1A1A1A] text-white border border-[#2A2A2A] rounded-bl-md"
                )}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {sending && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl rounded-bl-md px-4 py-3">
              <div className="flex items-center gap-2 text-[#A0A0A0] text-sm">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Reflexion en cours...</span>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="mt-4 flex gap-3">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ecris ton message..."
            rows={1}
            className={cn(
              "w-full resize-none rounded-xl px-4 py-3 pr-12",
              "bg-[#111] border border-[#2A2A2A] text-white text-sm",
              "placeholder:text-[#555] focus:outline-none focus:border-[#D4A532]",
              "focus:ring-1 focus:ring-[#D4A532]/30 transition-all",
              "max-h-32 scrollbar-thin"
            )}
          />
        </div>
        <Button
          onClick={handleSend}
          disabled={!input.trim() || sending}
          size="lg"
          icon={<Send className="h-4 w-4" />}
          className="shrink-0"
        >
          Envoyer
        </Button>
      </div>
    </div>
  );
}
