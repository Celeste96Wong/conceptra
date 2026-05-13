import Link from "next/link";

const labs = [
  {
    icon: "🐍",
    title: "Python Lab",
    desc: "Write and run real Python code in your browser. No installation needed.",
    features: ["10 guided lessons", "Real code execution", "Beginner challenges"],
    href: "/python",
    color: "from-yellow-500/20 to-orange-500/10",
    border: "hover:border-yellow-400/50",
    badge: "Ready",
    badgeColor: "text-green-400 bg-green-400/10",
  },
  {
    icon: "📊",
    title: "Data Visualization Lab",
    desc: "Input your own data and generate interactive charts instantly.",
    features: ["Bar, Line, Pie charts", "Custom data input", "Learn data storytelling"],
    href: "/labs/data-viz",
    color: "from-blue-500/20 to-cyan-500/10",
    border: "hover:border-blue-400/50",
    badge: "Ready",
    badgeColor: "text-green-400 bg-green-400/10",
  },
  {
    icon: "🗄️",
    title: "SQL Lab",
    desc: "Practice real SQL queries in your browser with sample datasets.",
    features: ["Run real SQL", "Sample databases", "Beginner to intermediate"],
    href: "/labs/sql",
    color: "from-purple-500/20 to-violet-500/10",
    border: "hover:border-purple-400/50",
    badge: "Ready",
    badgeColor: "text-green-400 bg-green-400/10",
  },
  {
    icon: "🖼️",
    title: "Image Processing Lab",
    desc: "Upload an image and apply real filters to understand how computers see.",
    features: ["Grayscale", "Edge detection", "Blur & sharpen"],
    href: "/labs/image",
    color: "from-pink-500/20 to-rose-500/10",
    border: "hover:border-pink-400/50",
    badge: "Coming Soon",
    badgeColor: "text-gray-400 bg-white/5",
  },
  {
    icon: "🤖",
    title: "AI Decision Simulator",
    desc: "Make real-world decisions and see how AI would simulate the outcomes.",
    features: ["Business scenarios", "Investment choices", "Ethical AI decisions"],
    href: "#",
    color: "from-red-500/20 to-orange-500/10",
    border: "hover:border-red-400/50",
    badge: "Coming Soon",
    badgeColor: "text-gray-400 bg-white/5",
  },
  {
    icon: "🔍",
    title: "JSON / API Explorer",
    desc: "See real API responses and learn how data flows between systems.",
    features: ["Real JSON viewer", "API structure explained", "Interactive explore"],
    href: "#",
    color: "from-teal-500/20 to-cyan-500/10",
    border: "hover:border-teal-400/50",
    badge: "Coming Soon",
    badgeColor: "text-gray-400 bg-white/5",
  },
];

export default function LabsPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">

      {/* Nav */}
      <nav className="flex justify-between items-center px-6 py-4 border-b border-white/10 sticky top-0 bg-[#0a0a0a]/90 backdrop-blur-md z-10">
        <Link href="/" className="text-sm text-gray-400 hover:text-white transition">
          ← Home
        </Link>
        <span className="font-semibold">🧪 Labs</span>
        <Link href="/ask" className="text-sm px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg transition">
          Ask Anything
        </Link>
      </nav>

      {/* Hero */}
      <section className="pt-16 pb-12 px-6 text-center max-w-2xl mx-auto">
        <div className="text-xs text-purple-400 bg-purple-400/10 px-3 py-1 rounded-full mb-6 inline-block tracking-widest uppercase">
          Interactive Learning Tools
        </div>
        <h1 className="text-4xl font-bold mb-4">
          Learn by{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
            Doing.
          </span>
        </h1>
        <p className="text-gray-400 text-base">
          Hands-on labs where you write real code, build real charts, and run real queries — all in your browser. No installation needed.
        </p>
      </section>

      {/* Labs Grid */}
      <section className="max-w-5xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {labs.map((lab) => (
            <Link
              key={lab.title}
              href={lab.href}
              className={`group rounded-2xl border border-white/10 bg-gradient-to-br ${lab.color} p-6 ${lab.border} transition-all duration-200 hover:scale-[1.02] hover:shadow-lg hover:shadow-purple-500/5 block ${
                lab.badge === "Coming Soon" ? "opacity-60 cursor-default pointer-events-none" : ""
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <span className="text-3xl">{lab.icon}</span>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${lab.badgeColor}`}>
                  {lab.badge}
                </span>
              </div>
              <h3 className="font-semibold text-base mb-2">{lab.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed mb-4">{lab.desc}</p>
              <ul className="space-y-1">
                {lab.features.map((f) => (
                  <li key={f} className="text-xs text-gray-500 flex items-center gap-1.5">
                    <span className="text-purple-400">✓</span> {f}
                  </li>
                ))}
              </ul>
              {lab.badge === "Ready" && (
                <div className="mt-4 text-xs text-purple-400 opacity-0 group-hover:opacity-100 transition">
                  Open Lab →
                </div>
              )}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}