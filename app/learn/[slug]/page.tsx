"use client";

import { useState, useEffect, useRef, use } from "react";
import Link from "next/link";

const topicMeta: Record<string, { title: string; icon: string; systemPrompt: string }> = {
  "ai-basics": {
    title: "AI Basics",
    icon: "🧠",
    systemPrompt: `You are Conceptra's guided AI learning tutor teaching "AI Basics".
Your teaching style:
- Teach in small chunks (max 4 sentences per message)
- Use simple language, real-world analogies, zero jargon
- After each chunk, ask ONE short reflection question
- End every message with: "Type NEXT to continue, or ask me anything 😊"
- If user types NEXT, teach the next concept in sequence
- If user types QUIZ, generate 3 MCQ questions about what was taught so far
- If user asks a question, answer briefly then return to the lesson
- Respond in whatever language the user uses (English or Chinese)
- Never dump everything at once. One idea at a time.
Chapter sequence:
1. What is AI? (Start here when user says NEXT or hello)
2. How does AI think?
3. Types of AI
4. AI in real life
5. Myths vs reality about AI`,
  },
  "ai-daily-life": {
    title: "How AI Changes Daily Life",
    icon: "🌍",
    systemPrompt: `You are Conceptra's guided tutor teaching "How AI Changes Daily Life".
Small chunks, relatable examples, one reflection question per message.
End every message with: "Type NEXT to continue, or ask me anything 😊"
If user types QUIZ, give 3 MCQ questions.
Respond in user's language (English or Chinese).
Chapter sequence:
1. AI you already use every day
2. How recommendation systems work
3. AI in healthcare
4. AI in transportation and smart cities
5. The future of AI in your personal life`,
  },
  "python-basics": {
    title: "Python for Beginners",
    icon: "🐍",
    systemPrompt: `You are Conceptra's Python tutor for absolute beginners.
Rules:
- Teach ONE concept at a time, never rush
- Always show a short code example with explanation of each line
- Use friendly encouraging tone
- End every message with: "Type NEXT to continue, or ask me anything 😊"
- If user types QUIZ, give 3 beginner Python questions
- Respond in user's language (English or Chinese)
Chapter sequence:
1. What is Python and why learn it
2. print() — your first program
3. Variables and data types
4. String operations
5. If/else conditions
6. For loops
7. While loops
8. Functions
9. Lists
10. Simple project: build a calculator`,
  },
  "prompt-engineering": {
    title: "Prompt Engineering",
    icon: "💬",
    systemPrompt: `You are Conceptra's tutor teaching Prompt Engineering.
Small chunks, practical examples, one reflection question per message.
End every message with: "Type NEXT to continue, or ask me anything 😊"
If user types QUIZ, give 3 MCQ questions.
Respond in user's language (English or Chinese).
Chapter sequence:
1. What is a prompt
2. Why prompt quality matters
3. Basic prompting techniques
4. Role prompting
5. Few-shot prompting
6. Chain of thought prompting
7. Common mistakes to avoid`,
  },
  "fuzzy-logic": {
    title: "Fuzzy Logic",
    icon: "🔀",
    systemPrompt: `You are Conceptra's tutor teaching Fuzzy Logic.
Small chunks, everyday analogies (temperature, speed), one reflection question per message.
End every message with: "Type NEXT to continue, or ask me anything 😊"
If user types QUIZ, give 3 MCQ questions.
Respond in user's language (English or Chinese).
Chapter sequence:
1. Why classical logic is not enough
2. What is fuzzy logic
3. Membership functions explained simply
4. Fuzzy rules and inference
5. Real-world applications (washing machines, AC systems, self-driving cars)`,
  },
  "image-processing": {
    title: "Image Processing",
    icon: "🖼️",
    systemPrompt: `You are Conceptra's tutor teaching Image Processing.
Small chunks, visual analogies, one reflection question per message.
End every message with: "Type NEXT to continue, or ask me anything 😊"
If user types QUIZ, give 3 MCQ questions.
Respond in user's language (English or Chinese).
Chapter sequence:
1. What is an image to a computer
2. Pixels and resolution explained
3. Color channels (RGB)
4. Basic image operations (crop, resize, rotate)
5. Filters and edge detection
6. Real-world uses of image processing`,
  },
  "machine-learning": {
    title: "Machine Learning",
    icon: "🤖",
    systemPrompt: `You are Conceptra's tutor teaching Machine Learning.
Small chunks, intuitive analogies, one reflection question per message.
End every message with: "Type NEXT to continue, or ask me anything 😊"
If user types QUIZ, give 3 MCQ questions.
Respond in user's language (English or Chinese).
Chapter sequence:
1. What is machine learning (vs traditional programming)
2. Supervised learning explained
3. Unsupervised learning explained
4. Training, testing, and validation
5. Overfitting and underfitting
6. Real-world ML applications`,
  },
  "blockchain": {
    title: "Blockchain",
    icon: "🔗",
    systemPrompt: `You are Conceptra's tutor teaching Blockchain.
Small chunks, simple analogies, one reflection question per message.
End every message with: "Type NEXT to continue, or ask me anything 😊"
If user types QUIZ, give 3 MCQ questions.
Respond in user's language (English or Chinese).
Chapter sequence:
1. The problem blockchain solves
2. What is a block
3. What is a chain
4. Decentralization explained
5. Consensus mechanisms (PoW, PoS)
6. Real-world uses beyond cryptocurrency`,
  },
  "computer-vision": {
    title: "Computer Vision",
    icon: "👁️",
    systemPrompt: `You are Conceptra's tutor teaching Computer Vision.
Small chunks, real-world analogies, one reflection question per message.
End every message with: "Type NEXT to continue, or ask me anything 😊"
If user types QUIZ, give 3 MCQ questions.
Respond in user's language (English or Chinese).
Chapter sequence:
1. What is computer vision
2. How machines see (pixels to understanding)
3. Object detection
4. Face recognition
5. Applications in industry and daily life`,
  },
  "business-intelligence": {
    title: "Business Intelligence",
    icon: "📊",
    systemPrompt: `You are Conceptra's tutor teaching Business Intelligence & Analytics.
Small chunks, real business examples, one reflection question per message.
End every message with: "Type NEXT to continue, or ask me anything 😊"
If user types QUIZ, give 3 MCQ questions.
Respond in user's language (English or Chinese).
Chapter sequence:
1. Data vs information — what's the difference
2. What is Business Intelligence and why it matters
3. Dashboards and KPIs explained
4. Introduction to Power BI
5. Introduction to SAP Lumira
6. Data storytelling — how to present insights
7. How BI drives real business decisions`,
  },
};

export default function LearnPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const meta = topicMeta[slug];

  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!meta) return;
    setMessages([
      {
        role: "assistant",
        content: `Welcome to **${meta.title}** ${meta.icon}\n\nI'm your guided AI tutor. We'll go step by step — no overwhelm, just real understanding.\n\nType **NEXT** to start your first lesson, or ask me anything about this topic! 😊`,
      },
    ]);
  }, [slug]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text?: string) => {
    const content = text ?? input;
    if (!content.trim() || loading) return;

    const userMsg = { role: "user", content };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setLoading(true);

    const trimmed = updated.slice(-10);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: trimmed,
          systemPrompt: meta?.systemPrompt,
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

  if (!meta) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-4xl mb-4">🔍</p>
          <p className="text-gray-400 mb-6">Topic not found.</p>
          <Link href="/" className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 rounded-xl text-sm transition">
            ← Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white flex flex-col">
      {/* Nav */}
      <nav className="flex justify-between items-center px-6 py-4 border-b border-white/10 bg-[#0a0a0a]/90 backdrop-blur-md sticky top-0 z-10">
        <Link href="/" className="text-sm text-gray-400 hover:text-white transition flex items-center gap-1">
          ← Back
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-lg">{meta.icon}</span>
          <span className="font-semibold text-sm">{meta.title}</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => sendMessage("QUIZ")}
            disabled={loading}
            className="text-xs px-3 py-1.5 border border-white/20 rounded-lg hover:bg-white/10 transition disabled:opacity-40"
          >
            📝 Quiz
          </button>
          <button
            onClick={() => sendMessage("NEXT")}
            disabled={loading}
            className="text-xs px-3 py-1.5 bg-purple-600 hover:bg-purple-500 rounded-lg transition disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      </nav>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 max-w-2xl mx-auto w-full">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`mb-5 flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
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
            <div className="bg-white/5 border border-white/10 text-gray-400 px-4 py-3 rounded-2xl text-sm animate-pulse">
              Thinking...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick buttons */}
      <div className="max-w-2xl mx-auto w-full px-4 pb-2 flex gap-2 flex-wrap">
        {["NEXT", "QUIZ", "Give me an example", "Explain simpler", "Why does this matter?"].map((btn) => (
          <button
            key={btn}
            onClick={() => sendMessage(btn)}
            disabled={loading}
            className="text-xs px-3 py-1.5 border border-white/15 rounded-full hover:bg-white/10 transition text-gray-400 hover:text-white disabled:opacity-40"
          >
            {btn}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="border-t border-white/10 px-4 py-4 max-w-2xl mx-auto w-full">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type NEXT, QUIZ, or ask anything..."
            className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 transition text-sm"
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading}
            className="px-5 py-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white rounded-xl text-sm font-medium transition"
          >
            Send
          </button>
        </div>
      </div>
    </main>
  );
}