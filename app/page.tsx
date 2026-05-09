"use client";

import { useState } from "react";

export default function Home() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
    }
  };

  const features = [
    {
      icon: "🧠",
      title: "Knowledge Graph",
      desc: "AI maps your understanding as a living graph — not a checklist.",
    },
    {
      icon: "🔍",
      title: "Blind Spot Detector",
      desc: "Finds gaps in your thinking before they become problems.",
    },
    {
      icon: "💬",
      title: "Socratic AI Tutor",
      desc: "Asks you questions instead of giving you answers. Real understanding only.",
    },
    {
      icon: "🗺️",
      title: "Adaptive Learning Path",
      desc: "Your curriculum is generated for you, not copy-pasted from a syllabus.",
    },
  ];

  return (
    <main className="min-h-screen bg-black text-white">

      {/* 顶部导航 */}
      <nav className="fixed top-0 w-full flex justify-between items-center px-8 py-4 border-b border-white/10 bg-black/80 backdrop-blur-sm z-10">
        <span className="font-bold tracking-tight">Conceptra</span>
        <button className="text-sm px-4 py-2 border border-white/30 rounded-lg hover:bg-white hover:text-black transition">
          Join Waitlist
        </button>
      </nav>

      {/* Hero 区块 */}
      <section className="flex flex-col items-center justify-center text-center px-6 pt-40 pb-24">
        <div className="text-sm text-gray-400 mb-4 tracking-widest uppercase">
          AI-Powered Learning
        </div>
        <h1 className="text-6xl font-bold mb-6 leading-tight max-w-2xl">
          Don't just learn.{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
            Understand.
          </span>
        </h1>
        <p className="text-xl text-gray-400 mb-10 max-w-xl">
          Conceptra builds your knowledge graph — not just your notes.
          AI that asks the right questions, not just gives answers.
        </p>
        <div className="flex gap-4 justify-center">
          <button className="px-8 py-3 bg-white text-black rounded-xl font-medium hover:scale-105 transition">
            Start Learning →
          </button>
          <button className="px-8 py-3 border border-white/30 rounded-xl hover:bg-white/10 transition">
            See How It Works
          </button>
        </div>
      </section>

      {/* Feature Cards 区块 */}
      <section className="px-6 pb-24 max-w-5xl mx-auto">
        <h2 className="text-center text-3xl font-bold mb-12 text-gray-100">
          How Conceptra works
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="border border-white/10 rounded-2xl p-6 hover:border-purple-400/50 hover:bg-white/5 transition"
            >
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Waitlist 区块 */}
      <section className="px-6 pb-32 flex flex-col items-center text-center">
        <div className="border border-white/10 rounded-3xl p-12 max-w-xl w-full bg-white/5">
          <h2 className="text-3xl font-bold mb-3">
            Be the first to know
          </h2>
          <p className="text-gray-400 mb-8">
            Conceptra is in early access. Join the waitlist and we'll reach out when your spot is ready.
          </p>

          {submitted ? (
            <div className="bg-purple-500/20 border border-purple-400/30 rounded-xl px-6 py-4 text-purple-300">
              ✓ You're on the list. We'll be in touch.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 transition"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-purple-500 hover:bg-purple-400 text-white rounded-xl font-medium transition"
              >
                Join Waitlist
              </button>
            </form>
          )}

          <p className="text-gray-600 text-xs mt-4">
            No spam. No credit card. Unsubscribe anytime.
          </p>
        </div>
      </section>

    </main>
  );
}