/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";

type ChartType = "bar" | "line" | "pie";

const presets = [
  {
    name: "Monthly Sales",
    labels: "Jan, Feb, Mar, Apr, May, Jun",
    values: "4200, 5800, 3900, 7100, 6500, 8200",
  },
  {
    name: "Student Grades",
    labels: "A, B, C, D, F",
    values: "15, 28, 22, 10, 5",
  },
  {
    name: "Website Traffic",
    labels: "Mon, Tue, Wed, Thu, Fri, Sat, Sun",
    values: "1200, 1900, 1500, 2100, 1800, 900, 600",
  },
  {
    name: "Market Share",
    labels: "Google, Apple, Microsoft, Amazon, Others",
    values: "35, 22, 18, 12, 13",
  },
];

const COLORS = [
  "rgba(168, 85, 247, 0.8)",
  "rgba(59, 130, 246, 0.8)",
  "rgba(16, 185, 129, 0.8)",
  "rgba(245, 158, 11, 0.8)",
  "rgba(239, 68, 68, 0.8)",
  "rgba(236, 72, 153, 0.8)",
  "rgba(20, 184, 166, 0.8)",
];

export default function DataVizPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<any>(null);
  const [chartType, setChartType] = useState<ChartType>("bar");
  const [title, setTitle] = useState("My Chart");
  const [labelsInput, setLabelsInput] = useState("Jan, Feb, Mar, Apr, May, Jun");
  const [valuesInput, setValuesInput] = useState("4200, 5800, 3900, 7100, 6500, 8200");
  const [error, setError] = useState("");
  const [chartLoaded, setChartLoaded] = useState(false);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/chart.js";
    script.onload = () => setChartLoaded(true);
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (chartLoaded) renderChart();
  }, [chartLoaded]);

  const renderChart = () => {
    const win = window as any;
    if (!canvasRef.current || !win.Chart) return;

    const labels = labelsInput.split(",").map((s: string) => s.trim()).filter(Boolean);
    const values = valuesInput.split(",").map((s: string) => parseFloat(s.trim())).filter((n: number) => !isNaN(n));

    if (labels.length === 0 || values.length === 0) {
      setError("Please enter valid labels and values.");
      return;
    }
    if (labels.length !== values.length) {
      setError(`Labels (${labels.length}) and values (${values.length}) must match.`);
      return;
    }
    setError("");

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;

    chartRef.current = new win.Chart(ctx, {
      type: chartType,
      data: {
        labels,
        datasets: [
          {
            label: title,
            data: values,
            backgroundColor: chartType === "pie" ? COLORS.slice(0, values.length) : COLORS[0],
            borderColor: chartType === "line" ? COLORS[0] : "transparent",
            borderWidth: chartType === "line" ? 2 : 0,
            fill: chartType === "line",
            tension: 0.4,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { labels: { color: "#9ca3af" } },
        },
        scales: chartType !== "pie" ? {
          x: { ticks: { color: "#6b7280" }, grid: { color: "rgba(255,255,255,0.05)" } },
          y: { ticks: { color: "#6b7280" }, grid: { color: "rgba(255,255,255,0.05)" } },
        } : undefined,
      },
    });
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      <nav className="flex justify-between items-center px-6 py-4 border-b border-white/10 sticky top-0 bg-[#0a0a0a]/90 backdrop-blur-md z-10">
        <Link href="/labs" className="text-sm text-gray-400 hover:text-white transition">
          ← Labs
        </Link>
        <span className="font-semibold">📊 Data Visualization Lab</span>
        <span className="text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full">Free</span>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-6">

        {/* Controls */}
        <div className="lg:w-72 flex-shrink-0 space-y-5">

          {/* Chart type */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Chart Type</p>
            <div className="flex gap-2">
              {(["bar", "line", "pie"] as ChartType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setChartType(t)}
                  className={`flex-1 py-2 rounded-xl text-sm capitalize transition ${
                    chartType === t
                      ? "bg-purple-600 text-white"
                      : "bg-white/5 text-gray-400 hover:bg-white/10"
                  }`}
                >
                  {t === "bar" ? "📊" : t === "line" ? "📈" : "🥧"} {t}
                </button>
              ))}
            </div>
          </div>

          {/* Presets */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Sample Datasets</p>
            <div className="space-y-2">
              {presets.map((p) => (
                <button
                  key={p.name}
                  onClick={() => {
                    setLabelsInput(p.labels);
                    setValuesInput(p.values);
                    setTitle(p.name);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-sm bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white transition"
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* Chart title */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Chart Title</p>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-400 transition"
            />
          </div>

          {/* Labels */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Labels (comma separated)</p>
            <textarea
              value={labelsInput}
              onChange={(e) => setLabelsInput(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-400 transition resize-none font-mono"
            />
          </div>

          {/* Values */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Values (comma separated)</p>
            <textarea
              value={valuesInput}
              onChange={(e) => setValuesInput(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-400 transition resize-none font-mono"
            />
          </div>

          {error && (
            <p className="text-xs text-red-400 bg-red-400/10 px-3 py-2 rounded-xl">{error}</p>
          )}

          <button
            onClick={renderChart}
            className="w-full py-3 bg-purple-600 hover:bg-purple-500 rounded-xl text-sm font-medium transition"
          >
            ▶ Generate Chart
          </button>
        </div>

        {/* Chart display */}
        <div className="flex-1">
          <div className="bg-white/3 border border-white/10 rounded-2xl p-6 min-h-[400px] flex items-center justify-center">
            <canvas ref={canvasRef} />
          </div>

          {/* Learning note */}
          <div className="mt-4 bg-cyan-400/5 border border-cyan-400/20 rounded-xl px-5 py-4">
            <p className="text-xs text-cyan-400 uppercase tracking-widest mb-2">💡 What you are learning</p>
            <p className="text-sm text-gray-400 leading-relaxed">
              {chartType === "bar" && "Bar charts compare values across categories. Best for showing differences between groups."}
              {chartType === "line" && "Line charts show trends over time. Best for visualizing changes and patterns."}
              {chartType === "pie" && "Pie charts show proportions of a whole. Best for showing percentage breakdowns."}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}