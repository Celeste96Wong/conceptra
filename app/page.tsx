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

const categories = [
  {
    id: "technology",
    label: "Technology",
    icon: "💻",
    color: "from-blue-500/20 to-cyan-500/10",
    border: "hover:border-blue-400/50",
    accent: "text-blue-400 bg-blue-400/10",
    topics: [
      { icon: "🧠", title: "AI Basics", slug: "ai-basics", desc: "What AI actually is — explained like a human." },
      { icon: "🤖", title: "Machine Learning", slug: "machine-learning", desc: "How computers learn from data." },
      { icon: "🔬", title: "Deep Learning", slug: "deep-learning", desc: "Neural networks that mimic the human brain." },
      { icon: "💬", title: "Prompt Engineering", slug: "prompt-engineering", desc: "How to talk to AI effectively." },
      { icon: "🐍", title: "Python", slug: "python-basics", desc: "Code without feeling overwhelmed.", href: "/python" },
      { icon: "📊", title: "R Programming", slug: "r-programming", desc: "Statistical computing made simple." },
      { icon: "🔗", title: "Blockchain", slug: "blockchain", desc: "Why decentralized systems exist." },
      { icon: "👁️", title: "Computer Vision", slug: "computer-vision", desc: "Teaching machines to interpret visuals." },
      { icon: "🖼️", title: "Image Processing", slug: "image-processing", desc: "How computers see and understand images." },
      { icon: "📈", title: "Data Science", slug: "data-science", desc: "Extract insights from raw data." },
      { icon: "🕸️", title: "Neural Networks", slug: "neural-networks", desc: "How deep learning architectures work." },
      { icon: "🗣️", title: "NLP", slug: "nlp", desc: "How machines understand human language." },
    ],
  },
  {
    id: "business",
    label: "Business",
    icon: "📊",
    color: "from-green-500/20 to-emerald-500/10",
    border: "hover:border-green-400/50",
    accent: "text-green-400 bg-green-400/10",
    topics: [
      { icon: "📊", title: "Business Intelligence", slug: "business-intelligence", desc: "Turn data into decisions." },
      { icon: "🔍", title: "Data Analytics", slug: "data-analytics", desc: "Find patterns that drive business growth." },
      { icon: "💰", title: "Finance", slug: "finance", desc: "How money moves in the business world." },
      { icon: "📈", title: "Investment", slug: "investment", desc: "How to make your money work for you." },
      { icon: "🧭", title: "Decision Making", slug: "decision-making", desc: "Frameworks to make better choices." },
      { icon: "🗂️", title: "Dashboard Thinking", slug: "dashboard-thinking", desc: "Design data dashboards that actually work." },
      { icon: "🎯", title: "KPI & Metrics", slug: "kpi-metrics", desc: "Measure what actually matters." },
    ],
  },
  {
    id: "science",
    label: "Science",
    icon: "🔭",
    color: "from-purple-500/20 to-violet-500/10",
    border: "hover:border-purple-400/50",
    accent: "text-purple-400 bg-purple-400/10",
    topics: [
      { icon: "🧬", title: "Biology", slug: "biology", desc: "The science of life explained simply." },
      { icon: "⚡", title: "Physics", slug: "physics", desc: "How the universe actually works." },
      { icon: "🧪", title: "Chemistry", slug: "chemistry", desc: "The building blocks of everything." },
      { icon: "🔀", title: "Fuzzy Logic", slug: "fuzzy-logic", desc: "How machines handle uncertainty." },
      { icon: "📐", title: "Mathematics", slug: "mathematics", desc: "Numbers and patterns that explain the world." },
    ],
  },
  {
    id: "life-skills",
    label: "Life Skills",
    icon: "🌱",
    color: "from-orange-500/20 to-amber-500/10",
    border: "hover:border-orange-400/50",
    accent: "text-orange-400 bg-orange-400/10",
    topics: [
      { icon: "💵", title: "Personal Finance", slug: "personal-finance", desc: "Take control of your money." },
      { icon: "⚡", title: "Productivity", slug: "productivity", desc: "Do more of what actually matters." },
      { icon: "🧠", title: "Psychology", slug: "psychology", desc: "Understand why humans think and act." },
      { icon: "🗣️", title: "Communication", slug: "communication", desc: "Say what you mean, mean what you say." },
      { icon: "🔍", title: "Critical Thinking", slug: "critical-thinking", desc: "Question everything, understand more." },
    ],
  },
  {
    id: "creative",
    label: "Creative",
    icon: "🎨",
    color: "from-pink-500/20 to-rose-500/10",
    border: "hover:border-pink-400/50",
    accent: "text-pink-400 bg-pink-400/10",
    topics: [
      { icon: "💡", title: "Design Thinking", slug: "design-thinking", desc: "Solve problems like a designer." },
      { icon: "📖", title: "Storytelling", slug: "storytelling", desc: "Make people feel something with your words." },
      { icon: "🎨", title: "UI/UX Basics", slug: "ui-ux-basics", desc: "Design experiences people love." },
      { icon: "🚀", title: "Innovation Thinking", slug: "innovation-thinking", desc: "How to think like a problem solver." },
    ],
  },
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [promptCount, setPromptCount] = useState(0);

  useEffect(() => {
    setPromptCount(getPromptCount());
  }, []);

  const remaining = Math.max(0, DAILY_LIMIT - promptCount);

  const filteredCategories = categories.map((cat) => ({
    ...cat,
    topics: cat.topics.filter(
      (t) =>
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.desc.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((cat) => cat.topics.length > 0);

  const displayCategories = search
    ? filteredCategories
    : activeCategory
    ? categories.filter((c) => c.id === activeCategory)
    : categories;

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">

      {/* Nav */}
      <nav className="fixed top-0 w-full z-20 border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur-md px-6 py-4 flex justify-between items-center">
        <span className="font-bold text-lg tracking-tight">Conceptra</span>
        <div className="flex gap-3 items-center">
          <Link href="/labs" className="text-sm text-gray-400 hover:text-white transition hidden sm:block">
            🧪 Labs
          </Link>
          <div className={`text-xs px-2 py-1 rounded-full hidden sm:block ${
            remaining <= 5 ? "text-red-400 bg-red-400/10" : "text-gray-500 bg-white/5"
          }`}>
            {remaining}/{DAILY_LIMIT} prompts left
          </div>
          <Link href="/ask" className="text-sm px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg transition">
            Ask Anything
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-36 pb-12 px-6 text-center max-w-3xl mx-auto">
        <div className="inline-block text-xs text-purple-400 bg-purple-400/10 px-3 py-1 rounded-full mb-6 tracking-widest uppercase">
          AI finally explained like a human
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold mb-5 leading-tight">
          Complex Concepts {" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
            Human Explanation
          </span>
        </h1>
        <p className="text-gray-400 text-lg mb-10 max-w-xl mx-auto">
          AI-guided learning that helps you truly understand technology, business, science, and life concepts.
        </p>

        {/* Search */}
        <input
          type="text"
          placeholder="Search any concept..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setActiveCategory(null); }}
          autoComplete="off"
          className="w-full max-w-md mx-auto block px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 transition text-sm"
        />
      </section>

      {/* Category Filter Tabs */}
      {!search && (
        <div className="flex gap-2 justify-center flex-wrap px-6 mb-10">
          <button
            onClick={() => setActiveCategory(null)}
            className={`text-sm px-4 py-2 rounded-full transition ${
              !activeCategory ? "bg-white text-black font-medium" : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
              className={`text-sm px-4 py-2 rounded-full transition flex items-center gap-1.5 ${
                activeCategory === cat.id
                  ? `${cat.accent} font-medium`
                  : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              {cat.icon} {cat.label}
            </button>
          ))}
        </div>
      )}

      {/* Categories & Topic Cards */}
      <section className="max-w-6xl mx-auto px-6 pb-24 space-y-16">
        {displayCategories.map((cat) => (
          <div key={cat.id}>
            {/* Category Header */}
            <div className="flex items-center gap-3 mb-6">
              <span className={`text-sm font-semibold px-3 py-1 rounded-full flex items-center gap-1.5 ${cat.accent}`}>
                {cat.icon} {cat.label}
              </span>
              <div className="flex-1 h-px bg-white/5" />
              <span className="text-xs text-gray-600">{cat.topics.length} topics</span>
            </div>

            {/* Topic Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {cat.topics.map((topic) => (
                <Link
                  key={topic.slug}
                  href={"href" in topic && topic.href ? topic.href : `/learn/${topic.slug}`}
                  className={`group rounded-2xl border border-white/10 bg-gradient-to-br ${cat.color} p-5 ${cat.border} transition-all duration-200 hover:scale-[1.02] hover:shadow-lg hover:shadow-purple-500/5 block`}
                >
                  <div className="text-2xl mb-3">{topic.icon}</div>
                  <h3 className="font-semibold text-sm mb-1.5">{topic.title}</h3>
                  <p className="text-gray-400 text-xs leading-relaxed">{topic.desc}</p>
                  <div className="mt-3 text-xs text-purple-400 opacity-0 group-hover:opacity-100 transition">
                    Start learning →
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}

        {/* No results */}
        {search && displayCategories.length === 0 && (
          <div className="text-center py-20">
            <p className="text-4xl mb-4">🔍</p>
            <p className="text-gray-400 mb-2">No topics found for "{search}"</p>
            <p className="text-gray-600 text-sm">Try a different keyword, or ask our AI directly.</p>
            <Link href="/ask" className="inline-block mt-4 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 rounded-xl text-sm transition">
              Ask Anything →
            </Link>
          </div>
        )}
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