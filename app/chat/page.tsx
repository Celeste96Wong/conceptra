"use client";

import { useState } from "react";

export default function Chat() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([
    {
      role: "assistant",
      content: "What concept would you like to truly understand today?",
    },
  ]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: input }),
    });

    const data = await res.json();
    setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-black text-white flex flex-col">
      
      {/* 顶部导航 */}
      <nav className="flex justify-between items-center px-8 py-4 border-b border-white/10">
        <a href="/" className="font-bold tracking-tight hover:opacity-70 transition">
          Conceptra
        </a>
        <span className="text-sm text-gray-400">Socratic AI Tutor</span>
      </nav>

      {/* 对话区域 */}
      <div className="flex-1 overflow-y-auto px-6 py-8 max-w-2xl mx-auto w-full">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`mb-6 flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`px-5 py-3 rounded-2xl max-w-lg text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-purple-500 text-white"
                  : "bg-white/10 text-gray-200"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start mb-6">
            <div className="bg-white/10 text-gray-400 px-5 py-3 rounded-2xl text-sm">
              Thinking...
            </div>
          </div>
        )}
      </div>

      {/* 输入区域 */}
      <div className="border-t border-white/10 px-6 py-4 max-w-2xl mx-auto w-full">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type a concept you want to understand..."
            className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 transition"
          />
          <button
            onClick={sendMessage}
            disabled={loading}
            className="px-6 py-3 bg-purple-500 hover:bg-purple-400 disabled:opacity-50 text-white rounded-xl font-medium transition"
          >
            Send
          </button>
        </div>
        <p className="text-gray-600 text-xs mt-2 text-center">
          Press Enter to send
        </p>
      </div>

    </main>
  );
}