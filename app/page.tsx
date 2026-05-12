"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const DAILY_LIMIT = 20;
const STORAGE_KEY = "conceptra_prompts";

function getPromptCount(): number {
  if (typeof window === "undefined") return 0;
  const today = new Date().toDateString();
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return 0;
  const data = JSON.parse(raw);
  if (data.date !== today) return 0;
  return data.count;
}

const concepts = {
  beginner: [
    {
      icon: "🌍",
      title: "How AI Changes Daily Life",
      desc: "Discover how AI already shapes your world.",
      href: "/learn/ai-daily-life",
      color: "from-green-500/20 to-emerald-500/10",
      border: "hover:border-green-400/50",
    },
    {
      icon: "🧠",
      title: "AI Basics",
      desc: "What AI actually is — explained like a human.",
      href: "/learn/ai-basics",
      color: "from-blue-500/20 to-cyan-500/10",
      border: "hover:border-blue-400/50",
    },
    {
      icon: "🐍",
      title: "Python for Beginners",
      desc: "Code without feeling overwhelmed.",
      href: "/python",
      color: "from-yellow-500/20 to-orange-500/10",
      border: "hover:border-yellow-400/50",
    },
  ],
  intermediate: [
    {
      icon: "💬",
      title: "Prompt Engineering",
      desc: "How to talk to AI effectively.",
      href: "/learn/prompt-engineering",
      color: "from-purple-500/20 to-pink-500/10",
      border: "hover:border-purple-400/50",
    },
    {
      icon: "🔀",
      title: "Fuzzy Logic",
      desc: "How machines handle uncertainty.",
      href: "/learn/fuzzy-logic",
      color: "from-pink-500/20 to-rose-500/10",
      border: "hover:border-pink-400/50",
    },
    {
      icon: "🖼️",
      title: "Image Processing",
      desc: "How computers see and understand images.",
      href: "/learn/image-processing",
      color: "from-indigo-500/20 to-blue-500/10",
      border: "hover:border-indigo-400/50",
    },
  ],
  advanced: [
    {
      icon: "🤖",
      title: "Machine Learning",
      desc: "How computers learn from data.",
      href: "/learn/machine-learning",
      color: "from-red-500/20 to-orange-500/10",
      border: "hover:border-red-400/50",
    },
    {
      icon: "🔗",
      title: "Blockchain",
      desc: "Why decentralized systems exist.",
      href: "/learn/blockchain",
      color: "from-amber-500/20 to-yellow-500/10",
      border: "hover:border-amber-400/50",
    },
    {
      icon: "👁️",
      title: "Computer Vision",
      desc: "Teaching machines to interpret visuals.",
      href: "/learn/computer-vision",
      color: "from-teal-500/20 to-cyan-500/10",
      border: "hover:border-teal-400/50",
    },
    {
      icon: "📊",
      title: "Business Intelligence",
      desc: "Turn data into decisions.",
      href: "/learn/business-intelligence",
      color: "from-violet-500/20 to-purple-500/10",
      border: "hover:border-violet-400/50",
    },
  ],
};

const levelLabel: Record<string, { label: string; color: string }> = {
  beginner: { label: "Beginner", color: "text-green-400 bg-green-400/10" },
  intermediate: { label: "Intermediate", color: "text-yellow-400 bg-yellow-400/10" },
  advanced: { label: "Advanced", color: "text-red-400 bg-red-400/10" },
};

export default function Home() {
  const [search, setSearch] = useState("");
  const [promptCount, setPromptCount] = useState(0);

  useEffect(() => {
    setPromptCount(getPromptCount());
  }, []);

  const remaining = Math.max(0, DAILY_LIMIT - promptCount);

  const filterCards = (cards: typeof concepts.beginner) =>
    cards.filter(
      (c) =>
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.desc.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">

      {/* Nav */}
      <nav className="fixed top-0 w-full z-20 border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur-md px-6 py-4 flex justify-between items-center">
        <span className="font-bold text-lg tracking-tight">Conceptra</span>
        <div className="flex gap-3 items-center">
          <Link href="/python" className="text-sm text-gray-400 hover:text-white transition hidden sm:block">
            🐍 Python Lab
          </Link>
          <div className={`text-xs px-2 py-1 rounded-full hidden sm:block ${
            remaining <= 5 ? "text-red-400 bg-red-400/10" : "text-gray-500 bg-white/5"
          }`}>
            {remaining}/{DAILY_LIMIT} AI prompts left
          </div>
          <Link
            href="/ask"
            className="text-sm px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg transition"
          >
            Ask Anything
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-36 pb-16 px-6 text-center max-w-3xl mx-auto">
        <div className="inline-block text-xs text-purple-400 bg-purple-400/10 px-3 py-1 rounded-full mb-6 tracking-widest uppercase">
          AI finally explained like a human
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold mb-5 leading-tight">
          What would you like to{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
            understand
          </span>{" "}
          today?
        </h1>
        <p className="text-gray-400 text-lg mb-10 max-w-xl mx-auto">
          Understand difficult concepts through interactive conversations, visual thinking, and guided learning.
        </p>
        <input
          type="text"
          placeholder="Search a concept..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          autoComplete="off"
          className="w-full max-w-md mx-auto block px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 transition text-sm"
        />
      </section>

      {/* Concept Cards */}
      <section className="max-w-6xl mx-auto px-6 pb-24 space-y-14">
        {(["beginner", "intermediate", "advanced"] as const).map((level) => {
          const filtered = filterCards(concepts[level]);
          if (filtered.length === 0) return null;
          return (
            <div key={level}>
              <div className="flex items-center gap-3 mb-6">
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${levelLabel[level].color}`}>
                  {levelLabel[level].label}
                </span>
                <div className="flex-1 h-px bg-white/5" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((card) => (
                  <Link
                    key={card.title}
                    href={card.href}
                    className={`group relative rounded-2xl border border-white/10 bg-gradient-to-br ${card.color} p-6 ${card.border} transition-all duration-200 hover:scale-[1.02] hover:shadow-lg hover:shadow-purple-500/10 block`}
                  >
                    <div className="text-3xl mb-4">{card.icon}</div>
                    <h3 className="font-semibold text-base mb-2">{card.title}</h3>
                    <p className="text-gray-400 text-sm leading-relaxed">{card.desc}</p>
                    <div className="mt-4 text-xs text-purple-400 opacity-0 group-hover:opacity-100 transition">
                      Start learning →
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-8 text-center">
        <p className="text-xs text-gray-600">
          Conceptra — AI-powered learning for everyone · Free: {DAILY_LIMIT} AI prompts/day
        </p>
      </footer>
    </main>
  );
}