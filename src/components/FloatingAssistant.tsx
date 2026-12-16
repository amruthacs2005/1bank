import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, X, Send, Sparkles } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const SUGGESTED_PROMPTS = [
  'How does reducing-balance EMI work?',
  'What is FOIR and why does it matter?',
  'How can I improve my credit score over time?',
];

export const FloatingAssistant: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Hello! I am the 1BANK financial education assistant. Ask me about EMI calculations, loan terminology, or credit score factors. (Educational guidance only — not loan approval advice.)',
    },
  ]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextMessages.slice(-6),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Assistant unavailable');
      }
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            err instanceof Error
              ? err.message
              : 'Unable to connect to the financial assistant right now.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence mode="wait">
        {open ? (
          <motion.div
            key="assistant-panel"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-[350px] sm:w-[390px] h-[500px] bg-white dark:bg-[#210B1A] border border-rose-200 dark:border-pink-800 rounded-2xl shadow-2xl shadow-pink-500/20 flex flex-col overflow-hidden"
          >
            <div className="px-4 py-3.5 bg-gradient-to-r from-[#BE185D] to-[#EC4899] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-rose-100" />
                <div>
                  <div className="font-display text-sm font-bold">1BANK Financial Guide</div>
                  <div className="text-[11px] text-rose-100">General education & EMI concepts</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-sm">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl leading-relaxed text-[13px] ${
                      m.role === 'user'
                        ? 'bg-[#DB2777] text-white rounded-br-sm'
                        : 'bg-[#FFF7FA] dark:bg-[#2D1125] text-[#2A0D1E] dark:text-pink-50 border border-rose-200/80 dark:border-pink-800 rounded-bl-sm'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="text-xs text-[#643B52] dark:text-pink-200/70">
                  Preparing response...
                </div>
              )}
            </div>

            {messages.length <= 2 && (
              <div className="px-4 pb-2 flex flex-wrap gap-1.5">
                {SUGGESTED_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="text-left text-[11px] px-2.5 py-1.5 rounded-lg bg-[#FFF7FA] dark:bg-[#2D1125] text-[#2A0D1E] dark:text-pink-100 border border-rose-200 dark:border-pink-800 hover:border-[#EC4899] transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="p-3 border-t border-rose-100 dark:border-pink-900 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about EMIs, FOIR, rates..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 text-sm text-[#2A0D1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send question"
                className="p-2.5 rounded-xl btn-3d-pink text-white disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.button
            key="assistant-trigger"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl btn-3d-pink text-white text-sm font-semibold"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Financial Guide</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
