"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";

const DAILY_LIMIT = 20;
const STORAGE_KEY = "conceptra_prompts";

function getUsageData(): { count: number; date: string } {
  if (typeof window === "undefined") return { count: 0, date: "" };
  const today = new Date().toDateString();
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return { count: 0, date: today };
  const data = JSON.parse(raw);
  if (data.date !== today) return { count: 0, date: today };
  return data;
}

function incrementUsage(): number {
  const today = new Date().toDateString();
  const data = getUsageData();
  const newCount = data.count + 1;
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ count: newCount, date: today }));
  return newCount;
}

const suggestedQuestions = [
  "What is machine learning?",
  "How does blockchain work?",
  "What is prompt engineering?",
  "How does AI actually work?",
  "What can I learn on Conceptra?",
  "什么是人工智能？",
  "机器学习和深度学习有什么区别？",
  "Python适合初学者吗？",
];

export default function AskPage() {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([
    {
      role: "assistant",
      content: `Hi! I'm Conceptra's AI assistant 👋\n\nAsk me anything — about AI, machine learning, coding, blockchain, business intelligence, or anything else you're curious about.\n\nI'll give you clear, simple, honest answers. What's on your mind?`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [promptCount, setPromptCount] = useState(0);
  const [limitReached, setLimitReached] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const data = getUsageData();
    setPromptCount(data.count);
    if (data.count >= DAILY_LIMIT) setLimitReached(true);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text?: string) => {
    const content = text ?? input;
    if (!content.trim() || loading || limitReached) return;

    const userMsg = { role: "user", content };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setLoading(true);

    const newCount = incrementUsage();
    setPromptCount(newCount);
    if (newCount >= DAILY_LIMIT) setLimitReached(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updated.slice(-12),
          systemPrompt: `You are Conceptra's helpful AI assistant. You answer any question clearly and helpfully.

PERSONALITY:
- Friendly, smart, direct
- Like a knowledgeable friend, not a textbook
- Never condescending

ANSWER STYLE:
- Give clear, accurate, well-structured answers
- Use simple language — avoid unnecessary jargon
- If explaining a concept, use a real-world analogy
- If the question is about code, show a short example
- Keep answers focused — don't ramble
- For complex topics, break into short sections

ABOUT CONCEPTRA:
- Conceptra is an AI-powered learning platform
- It teaches: AI Basics, Machine Learning, Blockchain, Prompt Engineering, Fuzzy Logic, Image Processing, Computer Vision, Business Intelligence, Python for Beginners
- Free plan: 20 AI prompts per day
- Pro plan: 50 prompts per day (coming soon)
- Users can go to specific topics from the homepage to learn in a structured way

LANGUAGE:
- Respond in whatever language the user uses
- Support English and Chinese equally well

Be genuinely helpful. If you don't know something, say so honestly.`,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const remaining = Math.max(0, DAILY_LIMIT - promptCount);

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white flex flex-col">

      {/* Nav */}
      <nav className="flex justify-between items-center px-6 py-4 border-b border-white/10 sticky top-0 bg-[#0a0a0a]/90 backdrop-blur-md z-10">
        <Link href="/" className="text-sm text-gray-400 hover:text-white transition">
          ← Home
        </Link>
        <div className="flex items-center gap-2">
          <span>💬</span>
          <span className="font-semibold text-sm">Ask Anything</span>
        </div>
        <div className={`text-xs px-3 py-1 rounded-full ${
          remaining <= 5 ? "text-red-400 bg-red-400/10" : "text-gray-400 bg-white/5"
        }`}>
          {remaining}/{DAILY_LIMIT} left today
        </div>
      </nav>

      {/* Limit banner */}
      {limitReached && (
        <div className="bg-purple-900/40 border-b border-purple-500/30 px-6 py-4 text-center">
          <p className="text-sm text-purple-200 mb-1">
            You've reached today's limit of {DAILY_LIMIT} AI prompts.
          </p>
          <p className="text-xs text-purple-400">
            Come back tomorrow, or upgrade to{" "}
            <span className="text-purple-300 font-medium">Conceptra Pro</span> for 50 prompts/day.
          </p>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 max-w-2xl mx-auto w-full">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`mb-5 flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center text-xs mr-3 mt-1 flex-shrink-0 font-bold">
                C
              </div>
            )}
            <div
              className={`px-4 py-3 rounded-2xl max-w-lg text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-purple-600 text-white"
                  : "bg-white/5 border border-white/10 text-gray-200"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start mb-5">
            <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center text-xs mr-3 flex-shrink-0 font-bold">
              C
            </div>
            <div className="bg-white/5 border border-white/10 text-gray-400 px-4 py-3 rounded-2xl text-sm animate-pulse">
              Thinking...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggested questions — only show at start */}
      {messages.length <= 1 && !limitReached && (
        <div className="max-w-2xl mx-auto w-full px-4 pb-3">
          <p className="text-xs text-gray-500 mb-2">Try asking:</p>
          <div className="flex flex-wrap gap-2">
            {suggestedQuestions.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="text-xs px-3 py-1.5 border border-white/15 rounded-full hover:bg-white/10 transition text-gray-400 hover:text-white"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="border-t border-white/10 px-4 py-4 max-w-2xl mx-auto w-full">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder={limitReached ? "Daily limit reached. Come back tomorrow!" : "Ask me anything..."}
            disabled={limitReached}
            autoComplete="off"
            className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 transition text-sm disabled:opacity-50"
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || limitReached}
            className="px-5 py-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white rounded-xl text-sm font-medium transition"
          >
            Send
          </button>
        </div>
        <p className="text-xs text-gray-600 mt-2 text-center">
          Ask in English or Chinese · {remaining} prompts remaining today
        </p>
      </div>
    </main>
  );
}