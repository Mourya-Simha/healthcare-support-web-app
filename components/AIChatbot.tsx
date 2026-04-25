"use client";

import React, { useState, useEffect, useRef, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Bot, Sparkles, ArrowRight, User } from "lucide-react";
import Link from "next/link";
import { chatbotHandler } from "@/actions/chatbot";

interface Message {
  id: string;
  role: "user" | "ai";
  content: string;
  suggestions?: { label: string; action: "message" | "link"; value: string }[];
}

const INITIAL_MESSAGE: Message = {
  id: "init",
  role: "ai",
  content: "Hi, I'm Aura — your AI triage assistant. I can help assess your situation and connect you with the right resources. How are you feeling today?",
  suggestions: [
    { label: "I need urgent help", action: "message", value: "I need urgent help" },
    { label: "I want to volunteer", action: "message", value: "I want to volunteer" },
    { label: "How does it work?", action: "message", value: "How does it work?" },
  ],
};

export const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [isPending, startTransition] = useTransition();
  const [hasUnread, setHasUnread] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isPending]);

  // Proactive unread dot after 5s idle when closed
  useEffect(() => {
    if (isOpen) {
      setHasUnread(false);
      return;
    }
    const t = setTimeout(() => setHasUnread(true), 5000);
    return () => clearTimeout(t);
  }, [isOpen]);

  // Focus input on open
  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 200);
  }, [isOpen]);

  const handleSend = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isPending) return;

    const userMsg: Message = { id: `u-${Date.now()}`, role: "user", content: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    const history = messages.map((m) => ({
      role: m.role === "ai" ? "assistant" as const : "user" as const,
      content: m.content,
    }));

    startTransition(async () => {
      const result = await chatbotHandler(trimmed, history);

      if (!result.success || !result.data) {
        setMessages((prev) => [...prev, {
          id: `err-${Date.now()}`,
          role: "ai",
          content: result.error ?? "I'm having trouble responding right now. Please try again.",
        }]);
        return;
      }

      const { reply, suggestions, actionLink } = result.data;

      const mappedSuggestions: Message["suggestions"] = [
        ...(actionLink ? [{ label: "Open →", action: "link" as const, value: actionLink }] : []),
        ...(suggestions?.map((s) => ({ label: s, action: "message" as const, value: s })) ?? []),
      ];

      setMessages((prev) => [...prev, {
        id: `ai-${Date.now()}`,
        role: "ai",
        content: reply,
        suggestions: mappedSuggestions.length > 0 ? mappedSuggestions : undefined,
      }]);
    });
  };

  return (
    <>
      {/* FAB */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsOpen(true)}
            aria-label="Open AI Assistant"
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-electric-blue text-black flex items-center justify-center shadow-[0_0_25px_rgba(0,240,255,0.45)] hover:shadow-[0_0_35px_rgba(0,240,255,0.65)] transition-shadow"
          >
            <MessageSquare className="w-6 h-6" />
            {hasUnread && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-red-500 border-2 border-black"
              />
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="fixed bottom-6 right-6 z-50 w-[360px] max-h-[580px] flex flex-col bg-black/75 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.7)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-gradient-to-r from-electric-blue/10 to-neon-purple/10 shrink-0">
              <div className="flex items-center gap-3">
                <div className="relative w-9 h-9 rounded-full bg-electric-blue/20 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-electric-blue" />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-soft-green rounded-full border-2 border-black" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-sm text-white">Aura</h3>
                    <span className="text-[10px] text-electric-blue bg-electric-blue/10 px-1.5 py-0.5 rounded-full flex items-center gap-1 font-semibold">
                      <Sparkles className="w-2.5 h-2.5" /> AI Triage
                    </span>
                  </div>
                  <p className="text-[10px] text-soft-green">Online · Avg. response &lt;2 min</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-500 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex flex-col gap-2 ${msg.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div className={`flex items-end gap-2 max-w-[88%] ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                    {msg.role === "ai" && (
                      <div className="w-6 h-6 rounded-full bg-electric-blue/20 flex items-center justify-center shrink-0 mb-0.5">
                        <Bot className="w-3.5 h-3.5 text-electric-blue" />
                      </div>
                    )}
                    {msg.role === "user" && (
                      <div className="w-6 h-6 rounded-full bg-neon-purple/20 flex items-center justify-center shrink-0 mb-0.5">
                        <User className="w-3.5 h-3.5 text-neon-purple" />
                      </div>
                    )}
                    <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-neon-purple/20 text-white border border-neon-purple/30 rounded-br-sm"
                        : "bg-white/8 text-gray-100 border border-white/10 rounded-bl-sm"
                    }`}>
                      {msg.content}
                    </div>
                  </div>

                  {/* Suggestions */}
                  {msg.role === "ai" && msg.suggestions && (
                    <div className="flex flex-wrap gap-2 ml-8">
                      {msg.suggestions.map((s, i) =>
                        s.action === "link" ? (
                          <Link
                            key={i}
                            href={s.value}
                            onClick={() => setIsOpen(false)}
                            className="text-xs bg-electric-blue/10 hover:bg-electric-blue/20 border border-electric-blue/30 text-electric-blue px-3 py-1.5 rounded-full transition-colors flex items-center gap-1 font-semibold"
                          >
                            {s.label} <ArrowRight className="w-3 h-3" />
                          </Link>
                        ) : (
                          <button
                            key={i}
                            onClick={() => handleSend(s.value)}
                            disabled={isPending}
                            className="text-xs bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white px-3 py-1.5 rounded-full transition-colors disabled:opacity-50"
                          >
                            {s.label}
                          </button>
                        )
                      )}
                    </div>
                  )}
                </motion.div>
              ))}

              {/* Typing Indicator */}
              {isPending && (
                <div className="flex items-end gap-2">
                  <div className="w-6 h-6 rounded-full bg-electric-blue/20 flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5 text-electric-blue" />
                  </div>
                  <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-white/8 border border-white/10 flex items-center gap-1.5">
                    {[0, 0.15, 0.3].map((delay, i) => (
                      <motion.div
                        key={i}
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 0.55, repeat: Infinity, delay }}
                        className="w-1.5 h-1.5 bg-gray-400 rounded-full"
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-white/10 bg-black/50 shrink-0">
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) handleSend(input); }}
                  placeholder="Describe your situation..."
                  disabled={isPending}
                  className="flex-1 bg-white/5 border border-white/10 rounded-full px-4 py-2.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-electric-blue/50 transition-colors disabled:opacity-60"
                />
                <motion.button
                  whileTap={{ scale: 0.88 }}
                  onClick={() => handleSend(input)}
                  disabled={!input.trim() || isPending}
                  className="w-10 h-10 rounded-full bg-electric-blue text-black flex items-center justify-center disabled:opacity-40 hover:bg-medical-cyan transition-colors shrink-0"
                >
                  <Send className="w-4 h-4" />
                </motion.button>
              </div>
              <p className="text-center text-[10px] text-gray-700 mt-2">
                AI for guidance only. Call 911 for life-threatening emergencies.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
