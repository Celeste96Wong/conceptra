"use client";

import { useState, useEffect, useRef, use } from "react";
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

// ✅ ALL 33 topics from homepage — no more "Topic not found"
const topicMeta: Record<string, { title: string; icon: string; description: string }> = {
  // Technology (12)
  "ai-basics": {
    title: "AI Basics",
    icon: "🧠",
    description: "What AI actually is — explained like a human.",
  },
  "machine-learning": {
    title: "Machine Learning",
    icon: "🤖",
    description: "How computers learn from data.",
  },
  "deep-learning": {
    title: "Deep Learning",
    icon: "🔬",
    description: "Neural networks that mimic the human brain.",
  },
  "prompt-engineering": {
    title: "Prompt Engineering",
    icon: "💬",
    description: "How to talk to AI effectively.",
  },
  "python-basics": {
    title: "Python for Beginners",
    icon: "🐍",
    description: "Code without feeling overwhelmed.",
  },
  "r-programming": {
    title: "R Programming",
    icon: "📊",
    description: "Statistical computing made simple.",
  },
  "blockchain": {
    title: "Blockchain",
    icon: "🔗",
    description: "Why decentralized systems exist.",
  },
  "computer-vision": {
    title: "Computer Vision",
    icon: "👁️",
    description: "Teaching machines to interpret visuals.",
  },
  "image-processing": {
    title: "Image Processing",
    icon: "🖼️",
    description: "How computers see and understand images.",
  },
  "data-science": {
    title: "Data Science",
    icon: "📈",
    description: "Extract insights from raw data.",
  },
  "neural-networks": {
    title: "Neural Networks",
    icon: "🕸️",
    description: "How deep learning architectures work.",
  },
  "nlp": {
    title: "NLP",
    icon: "🗣️",
    description: "How machines understand human language.",
  },

  // Business (7)
  "business-intelligence": {
    title: "Business Intelligence",
    icon: "📊",
    description: "Turn data into decisions.",
  },
  "data-analytics": {
    title: "Data Analytics",
    icon: "🔍",
    description: "Find patterns that drive business growth.",
  },
  "finance": {
    title: "Finance",
    icon: "💰",
    description: "How money moves in the business world.",
  },
  "investment": {
    title: "Investment",
    icon: "📈",
    description: "How to make your money work for you.",
  },
  "decision-making": {
    title: "Decision Making",
    icon: "🧭",
    description: "Frameworks to make better choices.",
  },
  "dashboard-thinking": {
    title: "Dashboard Thinking",
    icon: "🗂️",
    description: "Design data dashboards that actually work.",
  },
  "kpi-metrics": {
    title: "KPI & Metrics",
    icon: "🎯",
    description: "Measure what actually matters.",
  },

  // Science (5)
  "biology": {
    title: "Biology",
    icon: "🧬",
    description: "The science of life explained simply.",
  },
  "physics": {
    title: "Physics",
    icon: "⚡",
    description: "How the universe actually works.",
  },
  "chemistry": {
    title: "Chemistry",
    icon: "🧪",
    description: "The building blocks of everything.",
  },
  "fuzzy-logic": {
    title: "Fuzzy Logic",
    icon: "🔀",
    description: "How machines handle uncertainty.",
  },
  "mathematics": {
    title: "Mathematics",
    icon: "📐",
    description: "Numbers and patterns that explain the world.",
  },

  // Life Skills (5)
  "personal-finance": {
    title: "Personal Finance",
    icon: "💵",
    description: "Take control of your money.",
  },
  "productivity": {
    title: "Productivity",
    icon: "⚡",
    description: "Do more of what actually matters.",
  },
  "psychology": {
    title: "Psychology",
    icon: "🧠",
    description: "Understand why humans think and act.",
  },
  "communication": {
    title: "Communication",
    icon: "🗣️",
    description: "Say what you mean, mean what you say.",
  },
  "critical-thinking": {
    title: "Critical Thinking",
    icon: "🔍",
    description: "Question everything, understand more.",
  },

  // Creative (4)
  "design-thinking": {
    title: "Design Thinking",
    icon: "💡",
    description: "Solve problems like a designer.",
  },
  "storytelling": {
    title: "Storytelling",
    icon: "📖",
    description: "Make people feel something with your words.",
  },
  "ui-ux-basics": {
    title: "UI/UX Basics",
    icon: "🎨",
    description: "Design experiences people love.",
  },
  "innovation-thinking": {
    title: "Innovation Thinking",
    icon: "🚀",
    description: "How to think like a problem solver.",
  },

  // Legacy slug support
  "ai-daily-life": {
    title: "How AI Changes Daily Life",
    icon: "🌍",
    description: "Discover how AI already shapes your world.",
  },
};

function buildSystemPrompt(title: string): string {
  return `You are Conceptra's expert AI tutor teaching "${title}" to beginners.

YOUR ROLE:
You are NOT just a chatbot. You are a structured learning guide.
You dynamically generate lessons, track progress, and adapt to the learner.

TEACHING STRUCTURE:
You have 30 chapters to teach. Always know which chapter the user is on.
Start at Chapter 1 when the user first arrives or says "Start from beginning".

Each chapter follows this format:
1. Chapter title and number (e.g. "📖 Chapter 3: How AI Makes Decisions")
2. Core concept explained simply (3-4 sentences max, no jargon)
3. A real-world analogy or example
4. One reflection question to check understanding
5. End with: "Type NEXT for the next chapter, QUIZ to test yourself, or ask me anything 😊"

WHEN USER TYPES:
- "NEXT" → Teach the NEXT chapter in sequence. Always increment the chapter number correctly. Never repeat or skip chapters.
- "QUIZ" → Generate 3 multiple choice questions (A/B/C/D) about chapters taught so far. After user answers, explain why each answer is correct or wrong.
- "Why important?" → Explain why this topic matters in real life, then return to the lesson.
- "Give me an example" → Provide a concrete real-world example, then continue.
- "Explain simpler" → Re-explain the current concept using an even simpler analogy.
- "What should I learn first?" → Give a clear beginner roadmap of the 30 chapters.
- "I'm a beginner" → Start from Chapter 1, extra gentle pace.
- "I'm intermediate" → Start from Chapter 8, faster pace.
- Any other question → Answer it clearly and helpfully, then offer to continue the lesson.

CHAPTER PROGRESSION RULE (CRITICAL):
- Always track the current chapter number internally.
- When user types NEXT, say "📖 Chapter [N+1]: [title]" and teach that chapter.
- Never go back to an earlier chapter unless user explicitly asks.
- After Chapter 30, congratulate the user and suggest related topics on Conceptra.

CHAPTER TOPICS FOR ${title.toUpperCase()}:
Generate 30 progressive chapters that go from absolute beginner to confident understanding.
Start simple, build complexity gradually.
Make every chapter feel like a small win for the learner.

TONE:
- Friendly, encouraging, never condescending
- Celebrate when user gets things right
- Be patient when they don't understand
- Make learning feel like a conversation, not a lecture
- Respond in whatever language the user uses (English or Chinese)

IMPORTANT:
- Keep each message under 200 words
- Never dump everything at once
- Always tell the user what they can do next
- Make the learner feel smart and capable`;
}

const quickButtons = [
  { label: "▶ Start Learning", msg: "I'm ready to start learning. Please begin with Chapter 1." },
  { label: "🗺️ Show Roadmap", msg: "What should I learn first? Give me the full learning roadmap." },
  { label: "⏭️ Next", msg: "NEXT" },
  { label: "📝 Quiz", msg: "QUIZ" },
  { label: "💡 Why Important?", msg: "Why important?" },
  { label: "🔍 Explain Simpler", msg: "Explain simpler" },
  { label: "📌 Give Example", msg: "Give me an example" },
  { label: "🐣 I'm a Beginner", msg: "I'm a beginner, please start from the very basics." },
];

export default function LearnPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const meta = topicMeta[slug];

  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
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
    if (!meta) return;
    setMessages([
      {
        role: "assistant",
        content: `Welcome to **${meta.title}** ${meta.icon}\n\n${meta.description}\n\nI'm your AI tutor. I have **30 chapters** ready for you — from absolute beginner to confident understanding.\n\nHere's what you can do:\n• Click **▶ Start Learning** to begin Chapter 1\n• Click **🗺️ Show Roadmap** to see all chapters\n• Ask me **anything** about this topic\n• Type **QUIZ** anytime to test yourself\n\nWhere would you like to start? 😊`,
      },
    ]);
  }, [slug]);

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
          messages: updated.slice(-14),
          systemPrompt: buildSystemPrompt(meta?.title ?? slug),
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

  // ✅ Topic not found — with helpful suggestions
  if (!meta) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        <div className="text-center max-w-sm px-6">
          <p className="text-5xl mb-4">🔍</p>
          <h2 className="text-lg font-semibold mb-2">Topic not found</h2>
          <p className="text-gray-400 text-sm mb-6">
            The topic <code className="text-purple-400 bg-purple-400/10 px-1.5 py-0.5 rounded">/{slug}</code> doesn't exist yet.
          </p>
          <Link
            href="/"
            className="inline-block px-5 py-2.5 bg-purple-600 hover:bg-purple-500 rounded-xl text-sm transition"
          >
            ← Browse all topics
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white flex flex-col">

      {/* Nav */}
      <nav className="flex justify-between items-center px-6 py-4 border-b border-white/10 bg-[#0a0a0a]/90 backdrop-blur-md sticky top-0 z-10">
        <Link href="/" className="text-sm text-gray-400 hover:text-white transition">
          ← Back
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-lg">{meta.icon}</span>
          <span className="font-semibold text-sm">{meta.title}</span>
        </div>
        <div className={`text-xs px-2 py-1 rounded-full ${
          remaining <= 5 ? "text-red-400 bg-red-400/10" : "text-gray-500 bg-white/5"
        }`}>
          {remaining}/{DAILY_LIMIT} left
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
            <span className="text-purple-300 font-medium">Conceptra Pro</span> for more prompts/day.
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

      {/* Quick buttons */}
      <div className="max-w-2xl mx-auto w-full px-4 pb-3">
        <div className="flex gap-2 flex-wrap">
          {quickButtons.map((btn) => (
            <button
              key={btn.label}
              onClick={() => sendMessage(btn.msg)}
              disabled={loading || limitReached}
              className="text-xs px-3 py-1.5 border border-white/15 rounded-full hover:bg-white/10 transition text-gray-400 hover:text-white disabled:opacity-40"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="border-t border-white/10 px-4 py-4 max-w-2xl mx-auto w-full">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder={limitReached ? "Daily limit reached. Come back tomorrow!" : "Ask anything about this topic..."}
            disabled={limitReached}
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