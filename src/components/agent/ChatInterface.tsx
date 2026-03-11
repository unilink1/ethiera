'use client';

import { useState, useRef, useEffect, useCallback, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Send } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { ChatMessage } from './ChatMessage';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

interface ChatInterfaceProps {
  messages?: Message[];
  onSendMessage?: (content: string) => void | Promise<void>;
  isTyping?: boolean;
  placeholder?: string;
  className?: string;
}

export function ChatInterface({
  messages = [],
  onSendMessage,
  isTyping = false,
  placeholder = 'Ecrivez votre message...',
  className,
}: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    setInput('');
    await onSendMessage?.(trimmed);
    inputRef.current?.focus();
  }

  return (
    <div
      className={cn(
        'flex flex-col h-full rounded-xl bg-[#0A0A0A] border border-[#2A2A2A] overflow-hidden',
        className,
      )}
    >
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-[#555555] font-[family-name:var(--font-body)]">
              Demarrez la conversation...
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <ChatMessage
            key={msg.id}
            role={msg.role}
            content={msg.content}
            timestamp={msg.timestamp}
          />
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="bg-[#141414] border border-[#D4A532]/20 rounded-2xl rounded-bl-md px-4 py-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#D4A532] animate-bounce [animation-delay:0ms]" />
                <span className="h-2 w-2 rounded-full bg-[#D4A532] animate-bounce [animation-delay:150ms]" />
                <span className="h-2 w-2 rounded-full bg-[#D4A532] animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-[#2A2A2A] p-3 flex items-center gap-2"
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          className={cn(
            'flex-1 h-10 px-4 rounded-lg',
            'bg-white/5 backdrop-blur-sm',
            'border border-[#2A2A2A]',
            'text-white placeholder:text-[#555555]',
            'font-[family-name:var(--font-body)] text-sm',
            'transition-all duration-200 ease-out',
            'focus:outline-none focus:border-[#D4A532] focus:ring-1 focus:ring-[#D4A532]/30',
            'hover:border-[#3A3A3A]',
          )}
        />
        <motion.button
          type="submit"
          disabled={!input.trim()}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={cn(
            'h-10 w-10 rounded-lg shrink-0',
            'flex items-center justify-center',
            'transition-all duration-200',
            'disabled:opacity-30 disabled:cursor-not-allowed',
            input.trim()
              ? 'bg-gradient-to-r from-[#D4A532] to-[#E8C547] text-[#0A0A0A] shadow-[0_0_15px_rgba(212,165,50,0.3)]'
              : 'bg-white/5 text-[#555555]',
          )}
        >
          <Send className="h-4 w-4" />
        </motion.button>
      </form>
    </div>
  );
}
