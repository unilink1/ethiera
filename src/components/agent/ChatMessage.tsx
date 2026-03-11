'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
  className?: string;
}

export function ChatMessage({
  role,
  content,
  timestamp,
  className,
}: ChatMessageProps) {
  const isUser = role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={cn(
        'flex',
        isUser ? 'justify-end' : 'justify-start',
        className,
      )}
    >
      <div
        className={cn(
          'max-w-[80%] rounded-2xl px-4 py-3',
          isUser
            ? 'bg-[#1A1A1A] border border-[#2A2A2A] text-white rounded-br-md'
            : 'bg-[#141414] border border-[#D4A532]/20 text-white rounded-bl-md',
        )}
      >
        <p className="text-sm font-[family-name:var(--font-body)] whitespace-pre-wrap leading-relaxed">
          {content}
        </p>
        {timestamp && (
          <p
            className={cn(
              'mt-1.5 text-[10px] font-[family-name:var(--font-body)]',
              isUser ? 'text-[#555555] text-right' : 'text-[#555555]',
            )}
          >
            {timestamp}
          </p>
        )}
      </div>
    </motion.div>
  );
}
