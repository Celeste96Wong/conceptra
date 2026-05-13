"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

declare global {
  interface Window {
    initSqlJs: (config: { locateFile: (f: string) => string }) => Promise<SqlJsStatic>;
  }
}

interface SqlJsStatic {
  Database: new (data?: null) => SqlDatabase;
}

interface SqlDatabase {
  run: (sql: string) => void;
  exec: (sql: string) => SqlResult[];
}

interface SqlResult {
  columns: string[];
  values: unknown[][];
}

const exercises = [
  {
    id: 1,
    title: "Select All Students",
    desc: "Retrieve all records from the students table.",
    hint: "Use SELECT * to get all columns.",
    starter: "SELECT * FROM students;",
    solution: "SELECT * FROM students;",
  },
  {
    id: 2,
    title: "Filter by Grade",
    desc: "Find all students with grade 'A'.",
    hint: "Use WHERE grade = 'A'",
    starter: "SELECT * FROM students WHERE grade = ____;",
    solution: "SELECT * FROM students WHERE grade = 'A';",
  },
  {
    id: 3,
    title: "Order by Score",
    desc: "List all students ordered by score from highest to lowest.",
    hint: "Use ORDER BY score DESC",
    starter: "SELECT * FROM students ORDER BY ____ DESC;",
    solution: "SELECT * FROM students ORDER BY score DESC;",
  },
  {
    id: 4,
    title: "Count Students",
    desc: "Count how many students are in the table.",
    hint: "Use SELECT COUNT(*)",
    starter: "SELECT COUNT(*) FROM students;",
    solution: "SELECT COUNT(*) FROM students;",
  },
  {
    id: 5,
    title: "Average Score",
    desc: "Find the average score of all students.",
    hint: "Use SELECT AVG(score)",
    starter: "SELECT AVG(____) FROM students;",
    solution: "SELECT AVG(score) FROM students;",
  },
  {
    id: 6,
    title: "Join Tables",
    desc: "List student names with their course names.",
    hint: "Use JOIN courses ON students.course_id = courses.id",
    starter: "SELECT students.name, courses.course_name\nFROM students\nJOIN courses ON students.course_id = courses.id;",
    solution: "SELECT students.name, courses.course_name\nFROM students\nJOIN courses ON students.course_id = courses.id;",
  },
];

export default function SqlLabPage() {
  const [query, setQuery] = useState(exercises[0].starter);
  const [results, setResults] = useState<SqlResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeExercise, setActiveExercise] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const dbRef = useRef<SqlDatabase | null>(null);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.2/sql-wasm.min.js";
    script.onload = async () => {
      try {
        const SQL = await window.initSqlJs({
          locateFile: (file: string) =>
            `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.2/${file}`,
        });
        const db = new SQL.Database();

        // Create sample tables
        db.run(`
          CREATE TABLE courses (
            id INTEGER PRIMARY KEY,
            course_name TEXT
          );
          INSERT INTO courses VALUES (1, 'AI Basics');
          INSERT INTO courses VALUES (2, 'Python');
          INSERT INTO courses VALUES (3, 'Data Science');
          INSERT INTO courses VALUES (4, 'Blockchain');

          CREATE TABLE students (
            id INTEGER PRIMARY KEY,
            name TEXT,
            grade TEXT,
            score INTEGER,
            course_id INTEGER
          );
          INSERT INTO students VALUES (1, 'Alice', 'A', 95, 1);
          INSERT INTO students VALUES (2, 'Bob', 'B', 82, 2);
          INSERT INTO students VALUES (3, 'Charlie', 'A', 91, 1);
          INSERT INTO students VALUES (4, 'Diana', 'C', 73, 3);
          INSERT INTO students VALUES (5, 'Eve', 'B', 88, 2);
          INSERT INTO students VALUES (6, 'Frank', 'A', 97, 4);
          INSERT INTO students VALUES (7, 'Grace', 'D', 61, 3);
          INSERT INTO students VALUES (8, 'Henry', 'B', 85, 1);
        `);

        dbRef.current = db;
        setLoading(false);

        // Run default query
        runQuery(db, exercises[0].starter);
      } catch (e) {
        setError("Failed to load SQL engine. Please refresh.");
        setLoading(false);
      }
    };
    document.head.appendChild(script);
  }, []);

  const runQuery = (db: SqlDatabase, sql: string) => {
    try {
      const result = db.exec(sql);
      if (result.length > 0) {
        setResults(result[0]);
      } else {
        setResults({ columns: ["Result"], values: [["Query executed successfully"]] });
      }
      setError("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Query error");
      setResults(null);
    }
  };

  const handleRun = () => {
    if (!dbRef.current) return;
    runQuery(dbRef.current, query);
  };

  const loadExercise = (index: number) => {
    setActiveExercise(index);
    setQuery(exercises[index].starter);
    setResults(null);
    setError("");
    setShowHint(false);
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      <nav className="flex justify-between items-center px-6 py-4 border-b border-white/10 sticky top-0 bg-[#0a0a0a]/90 backdrop-blur-md z-10">
        <Link href="/labs" className="text-sm text-gray-400 hover:text-white transition">
          ← Labs
        </Link>
        <div className="flex items-center gap-2">
          <span>🗄️</span>
          <span className="font-semibold">SQL Lab</span>
          {loading && <span className="text-xs text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded-full animate-pulse">Loading...</span>}
          {!loading && <span className="text-xs text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">✓ Ready</span>}
        </div>
        <span className="text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full">Free</span>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-6">

        {/* Sidebar - Exercises */}
        <div className="lg:w-64 flex-shrink-0">
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-3 px-1">Exercises</p>

          {/* Schema reference */}
          <div className="bg-white/3 border border-white/8 rounded-xl p-4 mb-4">
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Tables</p>
            <div className="space-y-2 text-xs font-mono">
              <div>
                <p className="text-purple-400 mb-1">students</p>
                <p className="text-gray-500 pl-2">id, name, grade, score, course_id</p>
              </div>
              <div>
                <p className="text-blue-400 mb-1">courses</p>
                <p className="text-gray-500 pl-2">id, course_name</p>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            {exercises.map((ex, i) => (
              <button
                key={ex.id}
                onClick={() => loadExercise(i)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition flex items-center gap-2 ${
                  activeExercise === i
                    ? "bg-purple-600 text-white"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className={`text-xs px-1.5 py-0.5 rounded font-mono min-w-[24px] text-center ${
                  activeExercise === i ? "bg-white/20" : "bg-white/5"
                }`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                {ex.title}
              </button>
            ))}
          </div>
        </div>

        {/* Main */}
        <div className="flex-1 space-y-4">

          {/* Exercise info */}
          <div className="bg-white/3 border border-white/8 rounded-2xl p-5">
            <h2 className="font-semibold mb-1">{exercises[activeExercise].title}</h2>
            <p className="text-gray-400 text-sm">{exercises[activeExercise].desc}</p>
            <button
              onClick={() => setShowHint(!showHint)}
              className="mt-3 text-xs text-purple-400 hover:text-purple-300 transition"
            >
              {showHint ? "Hide hint" : "💡 Show hint"}
            </button>
            {showHint && (
              <p className="mt-2 text-xs text-cyan-300 bg-cyan-400/8 border border-cyan-400/20 px-3 py-2 rounded-lg">
                {exercises[activeExercise].hint}
              </p>
            )}
          </div>

          {/* SQL Editor */}
          <div className="rounded-2xl overflow-hidden border border-white/10">
            <div className="flex items-center justify-between bg-[#111] px-4 py-2.5 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                  <div className="w-3 h-3 rounded-full bg-green-500/70" />
                </div>
                <span className="text-xs text-gray-500 font-mono">query.sql</span>
              </div>
              <button
                onClick={() => setQuery(exercises[activeExercise].starter)}
                className="text-xs text-gray-500 hover:text-gray-300 transition"
              >
                ↺ Reset
              </button>
            </div>
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              spellCheck={false}
              rows={5}
              className="w-full bg-[#0d0d0d] px-5 py-4 text-sm font-mono text-white leading-relaxed resize-none focus:outline-none"
            />
          </div>

          {/* Run button */}
          <button
            onClick={handleRun}
            disabled={loading}
            className="px-6 py-2.5 bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition flex items-center gap-2"
          >
            ▶ Run Query
          </button>

          {/* Error */}
          {error && (
            <div className="bg-red-500/10 border border-red-400/30 rounded-xl px-4 py-3">
              <p className="text-xs text-red-400 font-mono">{error}</p>
            </div>
          )}

          {/* Results table */}
          {results && (
            <div className="rounded-2xl border border-white/10 overflow-hidden">
              <div className="bg-[#111] px-4 py-2.5 border-b border-white/10 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400" />
                <span className="text-xs text-gray-400 font-mono">
                  Results — {results.values.length} row{results.values.length !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/3">
                      {results.columns.map((col) => (
                        <th key={col} className="text-left px-4 py-2.5 text-xs text-purple-400 font-mono uppercase tracking-wider">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {results.values.map((row, i) => (
                      <tr key={i} className="border-b border-white/5 hover:bg-white/3 transition">
                        {row.map((cell, j) => (
                          <td key={j} className="px-4 py-2.5 text-gray-300 font-mono text-xs">
                            {String(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}