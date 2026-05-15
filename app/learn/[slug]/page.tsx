/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useRef, use } from "react";
import Link from "next/link";
import { curriculumData } from "@/data/curriculum";

const DAILY_LIMIT = 20;
const STORAGE_KEY = "conceptra_prompts";
const PROGRESS_KEY = "conceptra_progress";

// ── Prompt usage ──────────────────────────────────────────────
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

// ── Progress persistence ──────────────────────────────────────
interface Progress {
  currentChapter: number;
  completedChapters: number[];
  quizScores: Record<number, number>;
  lastVisited: string;
}

function loadProgress(slug: string): Progress {
  if (typeof window === "undefined") return { currentChapter: 1, completedChapters: [], quizScores: {}, lastVisited: "" };
  const raw = localStorage.getItem(`${PROGRESS_KEY}_${slug}`);
  if (!raw) return { currentChapter: 1, completedChapters: [], quizScores: {}, lastVisited: "" };
  return JSON.parse(raw);
}

function saveProgress(slug: string, progress: Progress) {
  if (typeof window === "undefined") return;
  localStorage.setItem(`${PROGRESS_KEY}_${slug}`, JSON.stringify({ ...progress, lastVisited: new Date().toISOString() }));
}

// ── Fallback for topics without curriculum data ───────────────
function buildFallbackPrompt(title: string): string {
  return `You are Conceptra's expert AI tutor teaching "${title}" to beginners.
Teach in small chunks (max 150 words per message). Use simple language and real-world analogies.
Track chapter progression internally. Start at Chapter 1.
When user types NEXT → teach next chapter. When user types QUIZ → give 3 MCQ questions.
End every message with: "Type NEXT to continue, QUIZ to test yourself, or ask me anything 😊"
Respond in the language the user uses (English or Chinese).`;
}

// ── Tab types ─────────────────────────────────────────────────
type Tab = "learn" | "video" | "quiz";

export default function LearnPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const curriculum = curriculumData[slug];

  const [progress, setProgress] = useState<Progress>({ currentChapter: 1, completedChapters: [], quizScores: {}, lastVisited: "" });
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [promptCount, setPromptCount] = useState(0);
  const [limitReached, setLimitReached] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("learn");
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [showTakeaways, setShowTakeaways] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const chapter = curriculum?.chapters[progress.currentChapter - 1];
  const totalChapters = curriculum?.chapters.length ?? 10;
  const progressPct = Math.round((progress.completedChapters.length / totalChapters) * 100);

  // Load saved progress + prompt count
  useEffect(() => {
    const saved = loadProgress(slug);
    setProgress(saved);
    const usage = getUsageData();
    setPromptCount(usage.count);
    if (usage.count >= DAILY_LIMIT) setLimitReached(true);
  }, [slug]);

  // Set welcome message
  useEffect(() => {
    const saved = loadProgress(slug);
    const title = curriculum?.title ?? slug.split("-").map((w: string) => w[0].toUpperCase() + w.slice(1)).join(" ");
    const icon = curriculum?.icon ?? "📚";
    const resuming = saved.completedChapters.length > 0;

    setMessages([{
      role: "assistant",
      content: resuming
        ? `Welcome back to **${title}** ${icon}\n\nYou've completed ${saved.completedChapters.length} of ${totalChapters} chapters. Ready to continue from Chapter ${saved.currentChapter}?\n\nClick **▶ Continue** or ask me anything! 😊`
        : `Welcome to **${title}** ${icon}\n\n${curriculum?.description ?? ""}\n\nI'm your AI tutor for this topic. Here's how this works:\n• Read the **chapter content** on the left\n• Watch the **recommended video**\n• Ask me to explain anything deeper\n• Take a **quiz** when you're ready\n\nClick **▶ Start Chapter 1** to begin! 😊`,
    }]);
  }, [slug]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Reset quiz state when chapter changes
  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setShowTakeaways(false);
    setActiveTab("learn");
  }, [progress.currentChapter]);

  const goToChapter = (n: number) => {
    const newProgress = { ...progress, currentChapter: n };
    setProgress(newProgress);
    saveProgress(slug, newProgress);
  };

  const markComplete = () => {
    if (!progress.completedChapters.includes(progress.currentChapter)) {
      const newProgress = {
        ...progress,
        completedChapters: [...progress.completedChapters, progress.currentChapter],
        currentChapter: Math.min(progress.currentChapter + 1, totalChapters),
      };
      setProgress(newProgress);
      saveProgress(slug, newProgress);
    } else {
      goToChapter(Math.min(progress.currentChapter + 1, totalChapters));
    }
  };

  const submitQuiz = () => {
    if (!chapter) return;
    const correct = chapter.quizQuestions.reduce((acc, q, i) => acc + (quizAnswers[i] === q.answer ? 1 : 0), 0);
    const score = Math.round((correct / chapter.quizQuestions.length) * 100);
    const newProgress = { ...progress, quizScores: { ...progress.quizScores, [progress.currentChapter]: score } };
    setProgress(newProgress);
    saveProgress(slug, newProgress);
    setQuizSubmitted(true);
  };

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

    const systemPrompt = curriculum && chapter
      ? `You are Conceptra's AI tutor for "${curriculum.title}".
The user is currently on Chapter ${progress.currentChapter}: "${chapter.title}".
Chapter summary: ${chapter.summary}
Chapter analogy: ${chapter.analogy}

Your role: Help the user understand THIS chapter deeply.
- Answer questions about this chapter
- Provide additional examples or analogies
- Simplify concepts if asked
- Confirm understanding

Keep responses under 150 words. Be encouraging and friendly.
End with an actionable suggestion.
Respond in the language the user uses (English or Chinese).`
      : buildFallbackPrompt(curriculum?.title ?? slug);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updated.slice(-10), systemPrompt }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Something went wrong. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const remaining = Math.max(0, DAILY_LIMIT - promptCount);

  // ── Fallback for topics without curriculum ────────────────
  if (!curriculum) {
    const title = slug.split("-").map((w: string) => w[0].toUpperCase() + w.slice(1)).join(" ");
    return (
      <main className="min-h-screen bg-[#0a0a0a] text-white flex flex-col">
        <nav className="flex justify-between items-center px-6 py-4 border-b border-white/10 sticky top-0 bg-[#0a0a0a]/90 z-10">
          <Link href="/" className="text-sm text-gray-400 hover:text-white transition">← Back</Link>
          <span className="font-semibold text-sm">📚 {title}</span>
          <div className={`text-xs px-2 py-1 rounded-full ${remaining <= 5 ? "text-red-400 bg-red-400/10" : "text-gray-500 bg-white/5"}`}>
            {remaining}/{DAILY_LIMIT} left
          </div>
        </nav>
        {limitReached && (
          <div className="bg-purple-900/40 border-b border-purple-500/30 px-6 py-3 text-center text-sm text-purple-200">
            Daily limit reached. Come back tomorrow or upgrade to <span className="text-purple-300 font-medium">Pro</span>.
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-4 py-6 max-w-2xl mx-auto w-full">
          {messages.map((msg, i) => (
            <div key={i} className={`mb-5 flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "assistant" && <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center text-xs mr-3 mt-1 flex-shrink-0 font-bold">C</div>}
              <div className={`px-4 py-3 rounded-2xl max-w-lg text-sm leading-relaxed whitespace-pre-wrap ${msg.role === "user" ? "bg-purple-600 text-white" : "bg-white/5 border border-white/10 text-gray-200"}`}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start mb-5">
              <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center text-xs mr-3 flex-shrink-0 font-bold">C</div>
              <div className="bg-white/5 border border-white/10 text-gray-400 px-4 py-3 rounded-2xl text-sm animate-pulse">Thinking...</div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
        <div className="max-w-2xl mx-auto w-full px-4 pb-2 flex gap-2 flex-wrap">
          {["▶ Start Learning", "🗺️ Show Roadmap", "⏭️ NEXT", "📝 QUIZ", "💡 Why Important?", "🔍 Explain Simpler"].map((btn) => (
            <button key={btn} onClick={() => sendMessage(btn)} disabled={loading || limitReached}
              className="text-xs px-3 py-1.5 border border-white/15 rounded-full hover:bg-white/10 transition text-gray-400 hover:text-white disabled:opacity-40">{btn}</button>
          ))}
        </div>
        <div className="border-t border-white/10 px-4 py-4 max-w-2xl mx-auto w-full">
          <div className="flex gap-3">
            <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder={limitReached ? "Daily limit reached." : "Ask anything about this topic..."}
              disabled={limitReached} autoComplete="off"
              className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 transition text-sm disabled:opacity-50" />
            <button onClick={() => sendMessage()} disabled={loading || limitReached}
              className="px-5 py-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white rounded-xl text-sm font-medium transition">Send</button>
          </div>
        </div>
      </main>
    );
  }

  // ── Full structured learning page ────────────────────────
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white flex flex-col">

      {/* Nav */}
      <nav className="flex justify-between items-center px-6 py-4 border-b border-white/10 bg-[#0a0a0a]/90 sticky top-0 z-10">
        <Link href="/" className="text-sm text-gray-400 hover:text-white transition">← Back</Link>
        <div className="flex items-center gap-2">
          <span className="text-lg">{curriculum.icon}</span>
          <span className="font-semibold text-sm">{curriculum.title}</span>
        </div>
        <div className={`text-xs px-2 py-1 rounded-full ${remaining <= 5 ? "text-red-400 bg-red-400/10" : "text-gray-500 bg-white/5"}`}>
          {remaining}/{DAILY_LIMIT} left
        </div>
      </nav>

      {/* Limit banner */}
      {limitReached && (
        <div className="bg-purple-900/40 border-b border-purple-500/30 px-6 py-3 text-center text-sm text-purple-200">
          Daily limit reached. Come back tomorrow or upgrade to{" "}
          <span className="text-purple-300 font-medium">Conceptra Pro</span>.
        </div>
      )}

      {/* Progress bar */}
      <div className="h-1 bg-white/5">
        <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="flex-1 flex flex-col lg:flex-row max-w-6xl mx-auto w-full px-4 py-6 gap-6">

        {/* Left: Chapter sidebar */}
        <div className="lg:w-52 flex-shrink-0">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-gray-500 uppercase tracking-widest">Chapters</p>
            <span className="text-xs text-purple-400">{progressPct}%</span>
          </div>
          <div className="space-y-1">
            {curriculum.chapters.map((ch) => {
              const isCompleted = progress.completedChapters.includes(ch.chapter);
              const isCurrent = progress.currentChapter === ch.chapter;
              return (
                <button key={ch.chapter} onClick={() => goToChapter(ch.chapter)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs transition flex items-center gap-2 ${
                    isCurrent ? "bg-purple-600 text-white" : isCompleted ? "text-green-400 bg-green-400/5 hover:bg-green-400/10" : "text-gray-500 hover:bg-white/5 hover:text-gray-300"
                  }`}>
                  <span className="flex-shrink-0">{isCompleted ? "✅" : isCurrent ? "▶" : "○"}</span>
                  <span className="truncate">{ch.chapter}. {ch.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: Main content */}
        <div className="flex-1 min-w-0 space-y-5">

          {/* Chapter header */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs text-purple-400 bg-purple-400/10 px-2 py-0.5 rounded-full">
                Chapter {chapter?.chapter} of {totalChapters}
              </span>
              {progress.completedChapters.includes(progress.currentChapter) && (
                <span className="text-xs text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">✅ Completed</span>
              )}
              {progress.quizScores[progress.currentChapter] !== undefined && (
                <span className="text-xs text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded-full">
                  Quiz: {progress.quizScores[progress.currentChapter]}%
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold">{chapter?.title}</h1>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-white/5 p-1 rounded-xl w-fit">
            {(["learn", "video", "quiz"] as Tab[]).map((t) => (
              <button key={t} onClick={() => setActiveTab(t)}
                className={`px-4 py-1.5 rounded-lg text-sm capitalize transition ${activeTab === t ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white"}`}>
                {t === "learn" ? "📖 Learn" : t === "video" ? "🎥 Video" : "📝 Quiz"}
              </button>
            ))}
          </div>

          {/* Learn Tab */}
          {activeTab === "learn" && chapter && (
            <div className="space-y-4">
              {/* Summary */}
              <div className="bg-white/3 border border-white/8 rounded-2xl p-5">
                <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Core Concept</p>
                <p className="text-sm text-gray-200 leading-relaxed">{chapter.summary}</p>
              </div>

              {/* Analogy */}
              <div className="bg-amber-500/5 border border-amber-400/20 rounded-2xl p-5">
                <p className="text-xs text-amber-400 uppercase tracking-widest mb-3">🌍 Real-World Analogy</p>
                <p className="text-sm text-gray-300 leading-relaxed">{chapter.analogy}</p>
              </div>

              {/* Key Takeaways */}
              <div>
                <button onClick={() => setShowTakeaways(!showTakeaways)}
                  className="w-full bg-cyan-400/5 border border-cyan-400/20 rounded-2xl p-4 flex items-center justify-between hover:bg-cyan-400/8 transition">
                  <span className="text-xs text-cyan-400 uppercase tracking-widest">📌 Key Takeaways</span>
                  <span className="text-cyan-400 text-sm">{showTakeaways ? "▲" : "▼"}</span>
                </button>
                {showTakeaways && (
                  <div className="bg-cyan-400/5 border border-cyan-400/20 border-t-0 rounded-b-2xl px-5 pb-4 space-y-2 mt-0">
                    {chapter.keyTakeaways.map((t, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm text-gray-300">
                        <span className="text-cyan-400 mt-0.5 flex-shrink-0">✓</span>
                        {t}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Complete button */}
              <button onClick={markComplete}
                className="w-full py-3 bg-green-600 hover:bg-green-500 rounded-xl text-sm font-medium transition">
                {progress.completedChapters.includes(progress.currentChapter)
                  ? `Continue to Chapter ${Math.min(progress.currentChapter + 1, totalChapters)} →`
                  : "✅ Mark Complete & Continue"}
              </button>
            </div>
          )}

          {/* Video Tab */}
          {activeTab === "video" && chapter && (
            <div className="space-y-4">
              <div className="bg-white/3 border border-white/8 rounded-2xl overflow-hidden">
                <div className="aspect-video w-full">
                  <iframe
                    src={`https://www.youtube.com/embed/${chapter.youtubeId}?rel=0&modestbranding=1`}
                    title={`${chapter.title} — Learning Video`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  />
                </div>
              </div>
              <div className="bg-white/3 border border-white/8 rounded-xl px-4 py-3 text-xs text-gray-400">
                🎥 Curated video for: <span className="text-white">{chapter.title}</span>
              </div>
              <button onClick={() => setActiveTab("quiz")}
                className="w-full py-3 bg-purple-600 hover:bg-purple-500 rounded-xl text-sm font-medium transition">
                Ready to Test Yourself? Take the Quiz →
              </button>
            </div>
          )}

          {/* Quiz Tab */}
          {activeTab === "quiz" && chapter && (
            <div className="space-y-4">
              {!quizSubmitted ? (
                <>
                  <div className="bg-white/3 border border-white/8 rounded-xl px-4 py-3">
                    <p className="text-xs text-gray-400">Chapter {chapter.chapter} Quiz · {chapter.quizQuestions.length} questions</p>
                  </div>
                  {chapter.quizQuestions.map((q, qi) => (
                    <div key={qi} className="bg-white/3 border border-white/8 rounded-2xl p-5 space-y-3">
                      <p className="text-sm font-medium text-gray-100">{qi + 1}. {q.question}</p>
                      <div className="space-y-2">
                        {q.options.map((opt, oi) => (
                          <button key={oi} onClick={() => setQuizAnswers({ ...quizAnswers, [qi]: oi })}
                            className={`w-full text-left px-4 py-2.5 rounded-xl text-sm transition ${
                              quizAnswers[qi] === oi
                                ? "bg-purple-600 text-white border border-purple-400"
                                : "bg-white/5 text-gray-300 hover:bg-white/10 border border-transparent"
                            }`}>
                            <span className="text-xs mr-2 opacity-60">{["A", "B", "C", "D"][oi]}.</span>{opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  <button
                    onClick={submitQuiz}
                    disabled={Object.keys(quizAnswers).length < chapter.quizQuestions.length}
                    className="w-full py-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 rounded-xl text-sm font-medium transition">
                    Submit Quiz
                  </button>
                </>
              ) : (
                <div className="space-y-4">
                  {/* Score */}
                  <div className={`rounded-2xl p-5 text-center border ${
                    progress.quizScores[progress.currentChapter] >= 80
                      ? "bg-green-500/10 border-green-400/30"
                      : "bg-amber-500/10 border-amber-400/30"
                  }`}>
                    <p className="text-3xl font-bold mb-1">{progress.quizScores[progress.currentChapter]}%</p>
                    <p className="text-sm text-gray-400">
                      {progress.quizScores[progress.currentChapter] >= 80
                        ? "🎉 Great job! You understand this chapter well."
                        : "💪 Good effort! Review the chapter and try again."}
                    </p>
                  </div>

                  {/* Answers review */}
                  {chapter.quizQuestions.map((q, qi) => {
                    const userAnswer = quizAnswers[qi];
                    const correct = userAnswer === q.answer;
                    return (
                      <div key={qi} className={`rounded-2xl p-4 border text-sm space-y-2 ${correct ? "bg-green-500/5 border-green-400/20" : "bg-red-500/5 border-red-400/20"}`}>
                        <p className="font-medium text-gray-100">{qi + 1}. {q.question}</p>
                        <p className={correct ? "text-green-400" : "text-red-400"}>
                          {correct ? "✅ Correct" : `❌ You chose: ${q.options[userAnswer]} · Correct: ${q.options[q.answer]}`}
                        </p>
                        <p className="text-gray-400 text-xs">{q.explanation}</p>
                      </div>
                    );
                  })}

                  {/* Actions */}
                  <div className="flex gap-3">
                    <button onClick={() => { setQuizAnswers({}); setQuizSubmitted(false); }}
                      className="flex-1 py-2.5 border border-white/15 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5 transition">
                      Retry Quiz
                    </button>
                    <button onClick={markComplete}
                      className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-500 rounded-xl text-sm transition">
                      Next Chapter →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: AI Chat */}
        <div className="lg:w-80 flex-shrink-0 flex flex-col border border-white/10 rounded-2xl overflow-hidden" style={{ maxHeight: "70vh" }}>
          <div className="px-4 py-3 border-b border-white/10 bg-white/3 flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center text-xs font-bold">C</div>
            <span className="text-sm font-medium">Ask AI Tutor</span>
            <span className="ml-auto text-xs text-gray-500">{remaining} left</span>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`px-3 py-2 rounded-xl max-w-[90%] text-xs leading-relaxed whitespace-pre-wrap ${
                  msg.role === "user" ? "bg-purple-600 text-white" : "bg-white/5 border border-white/10 text-gray-300"
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/5 border border-white/10 text-gray-400 px-3 py-2 rounded-xl text-xs animate-pulse">Thinking...</div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick actions */}
          <div className="px-3 py-2 border-t border-white/10 flex gap-1.5 flex-wrap">
            {["Explain simpler", "Give example", "Why important?"].map((btn) => (
              <button key={btn} onClick={() => sendMessage(btn)} disabled={loading || limitReached}
                className="text-xs px-2.5 py-1 border border-white/15 rounded-full hover:bg-white/10 transition text-gray-400 hover:text-white disabled:opacity-40">
                {btn}
              </button>
            ))}
          </div>

          <div className="px-3 pb-3 pt-1">
            <div className="flex gap-2">
              <input type="text" value={input} onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder={limitReached ? "Limit reached" : "Ask anything..."}
                disabled={limitReached} autoComplete="off"
                className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 transition text-xs disabled:opacity-50" />
              <button onClick={() => sendMessage()} disabled={loading || limitReached}
                className="px-3 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white rounded-xl text-xs transition">
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}