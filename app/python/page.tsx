"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

declare global {
  interface Window {
    loadPyodide: (config: { indexURL: string }) => Promise<PyodideInterface>;
  }
}

interface PyodideInterface {
  runPythonAsync: (code: string) => Promise<unknown>;
}

const lessons = [
  {
    id: 1,
    title: "Hello, World!",
    tag: "Getting Started",
    tagColor: "text-green-400 bg-green-400/10",
    concept: "Your very first Python program.",
    explanation: [
      { type: "text", content: "Python is one of the most beginner-friendly programming languages in the world." },
      { type: "text", content: "The print() function tells Python to display something on the screen." },
      { type: "note", content: "💡 Tip: Everything inside the quotes \" \" is called a string — it's just text." },
    ],
    starterCode: `# This is a comment — Python ignores it\n# Comments help you explain your code\n\nprint("Hello, World!")\nprint("Welcome to Conceptra!")\n\n# Try changing the text inside the quotes!`,
    challenge: "Change the second line to print your own name.",
  },
  {
    id: 2,
    title: "Variables",
    tag: "Storing Data",
    tagColor: "text-blue-400 bg-blue-400/10",
    concept: "Variables are like labeled boxes that store information.",
    explanation: [
      { type: "text", content: "A variable stores a value so you can use it later." },
      { type: "text", content: "You create a variable by writing: variable_name = value" },
      { type: "note", content: "💡 Tip: Variable names cannot have spaces. Use underscore: my_name" },
      { type: "warning", content: "⚠️ Python is case-sensitive. 'Name' and 'name' are different variables!" },
    ],
    starterCode: `# Create variables\nname = "Alice"\nage = 20\ncity = "Kuala Lumpur"\n\n# Print them\nprint(name)\nprint(age)\nprint(city)\n\n# Try changing the values above!`,
    challenge: "Add a new variable called 'favorite_food' and print it.",
  },
  {
    id: 3,
    title: "Data Types",
    tag: "Types of Data",
    tagColor: "text-cyan-400 bg-cyan-400/10",
    concept: "Python has different types of data.",
    explanation: [
      { type: "text", content: "String (str) — text in quotes: \"hello\"" },
      { type: "text", content: "Integer (int) — whole numbers: 42" },
      { type: "text", content: "Float (float) — decimal numbers: 3.14" },
      { type: "text", content: "Boolean (bool) — only True or False" },
      { type: "note", content: "💡 Tip: Use type() to check what type a variable is." },
    ],
    starterCode: `name = "Alice"        # String\nage = 20              # Integer\nheight = 1.65         # Float\nis_student = True     # Boolean\n\nprint(type(name))\nprint(type(age))\nprint(type(height))\nprint(type(is_student))`,
    challenge: "Create a variable called 'gpa' with value 3.75 and print its type.",
  },
  {
    id: 4,
    title: "String Operations",
    tag: "Working with Text",
    tagColor: "text-yellow-400 bg-yellow-400/10",
    concept: "You can do many useful things with strings.",
    explanation: [
      { type: "text", content: "Join strings together using + (concatenation)." },
      { type: "text", content: "f-strings are the cleanest way to mix variables with text." },
      { type: "note", content: "💡 Tip: f-strings start with f before the quote: f\"Hello {name}\"" },
    ],
    starterCode: `first = "Hello"\nlast = "World"\n\n# Concatenation\nresult1 = first + " " + last\nprint(result1)\n\n# f-string (recommended)\nname = "Alice"\nage = 20\nresult2 = f"My name is {name} and I am {age} years old."\nprint(result2)\n\n# String methods\nword = "python"\nprint(word.upper())\nprint(word.capitalize())`,
    challenge: "Create an f-string that says: 'I am learning Python in [your city]!'",
  },
  {
    id: 5,
    title: "If / Else",
    tag: "Making Decisions",
    tagColor: "text-orange-400 bg-orange-400/10",
    concept: "Conditions let your program make decisions.",
    explanation: [
      { type: "text", content: "if checks a condition. If True, run the indented code." },
      { type: "text", content: "elif means 'else if' — check another condition." },
      { type: "text", content: "else runs if none of the above conditions were True." },
      { type: "warning", content: "⚠️ Indentation matters in Python! Always use 4 spaces inside blocks." },
    ],
    starterCode: `score = 75\n\nif score >= 90:\n    print("Grade: A — Excellent!")\nelif score >= 80:\n    print("Grade: B — Good job!")\nelif score >= 70:\n    print("Grade: C — Keep going!")\nelse:\n    print("Grade: F — Study harder!")\n\n# Try changing the score value!`,
    challenge: "Change the score to 95 and run again. What grade do you get?",
  },
  {
    id: 6,
    title: "For Loops",
    tag: "Repeating Actions",
    tagColor: "text-pink-400 bg-pink-400/10",
    concept: "Loops let you repeat code without writing it multiple times.",
    explanation: [
      { type: "text", content: "A for loop repeats code a set number of times." },
      { type: "text", content: "range(5) gives numbers 0,1,2,3,4. range(1,6) gives 1,2,3,4,5." },
      { type: "note", content: "💡 Tip: The variable i takes each value one by one automatically." },
    ],
    starterCode: `# Count from 1 to 5\nfor i in range(1, 6):\n    print(f"Number: {i}")\n\nprint("---")\n\n# Loop through a list\nfruits = ["apple", "banana", "mango"]\nfor fruit in fruits:\n    print(f"I like {fruit}")`,
    challenge: "Add 'durian' to the fruits list and run again.",
  },
  {
    id: 7,
    title: "While Loops",
    tag: "Repeating Until Done",
    tagColor: "text-red-400 bg-red-400/10",
    concept: "While loops keep running as long as a condition is True.",
    explanation: [
      { type: "text", content: "A while loop checks a condition before each repeat." },
      { type: "text", content: "It stops when the condition becomes False." },
      { type: "warning", content: "⚠️ Always make sure your loop will eventually stop! Infinite loops crash your program." },
      { type: "note", content: "💡 count += 1 is short for count = count + 1" },
    ],
    starterCode: `count = 1\n\nwhile count <= 5:\n    print(f"Count is: {count}")\n    count += 1\n\nprint("Loop finished!")`,
    challenge: "Change the loop to count from 1 to 10.",
  },
  {
    id: 8,
    title: "Functions",
    tag: "Reusable Code",
    tagColor: "text-violet-400 bg-violet-400/10",
    concept: "Functions are reusable blocks of code you can call by name.",
    explanation: [
      { type: "text", content: "Define a function using def, then give it a name." },
      { type: "text", content: "Parameters are inputs you pass into the function." },
      { type: "text", content: "return sends a value back to wherever the function was called." },
      { type: "note", content: "💡 Write once, use many times — that's the power of functions!" },
    ],
    starterCode: `def greet(name):\n    print(f"Hello, {name}! Welcome to Conceptra.")\n\ngreet("Alice")\ngreet("Bob")\n\n# Function that returns a value\ndef add(a, b):\n    return a + b\n\nresult = add(10, 5)\nprint(f"10 + 5 = {result}")`,
    challenge: "Write a function called multiply(a, b) that returns a × b.",
  },
  {
    id: 9,
    title: "Lists",
    tag: "Collections of Data",
    tagColor: "text-teal-400 bg-teal-400/10",
    concept: "Lists store multiple values in one variable.",
    explanation: [
      { type: "text", content: "A list holds multiple items in order, inside square brackets []." },
      { type: "text", content: "Access items by index — the first item is index 0." },
      { type: "text", content: "append() adds to the end. remove() deletes an item." },
      { type: "note", content: "💡 len(my_list) tells you how many items are in the list." },
    ],
    starterCode: `students = ["Alice", "Bob", "Charlie"]\n\nprint(students[0])   # First item\nprint(students[-1])  # Last item\n\nstudents.append("Diana")\nprint(students)\n\nstudents.remove("Bob")\nprint(students)\n\nprint(f"Total: {len(students)}")`,
    challenge: "Create a list of 3 foods and print each one using a for loop.",
  },
  {
    id: 10,
    title: "Mini Calculator",
    tag: "🎉 Final Project",
    tagColor: "text-purple-400 bg-purple-400/10",
    concept: "Put everything together — build a real calculator!",
    explanation: [
      { type: "text", content: "This project uses: variables, functions, if/else, and print." },
      { type: "note", content: "💡 You've learned all the pieces. Now let's build something real!" },
      { type: "warning", content: "⚠️ Notice how we handle division by zero — always think about edge cases!" },
    ],
    starterCode: `def add(a, b):\n    return a + b\n\ndef subtract(a, b):\n    return a - b\n\ndef multiply(a, b):\n    return a * b\n\ndef divide(a, b):\n    if b == 0:\n        return "Error: Cannot divide by zero!"\n    return a / b\n\nnum1 = 10\nnum2 = 3\n\nprint(f"{num1} + {num2} = {add(num1, num2)}")\nprint(f"{num1} - {num2} = {subtract(num1, num2)}")\nprint(f"{num1} x {num2} = {multiply(num1, num2)}")\nprint(f"{num1} / {num2} = {divide(num1, num2):.2f}")\nprint(f"{num1} / 0 = {divide(num1, 0)}")`,
    challenge: "Add a power(a, b) function that returns a to the power of b. Hint: use **",
  },
];

export default function PythonPage() {
  const [active, setActive] = useState(0);
  const [userCode, setUserCode] = useState(lessons[0].starterCode);
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [pyodideReady, setPyodideReady] = useState(false);
  const [showChallenge, setShowChallenge] = useState(false);
  const [loadingPyodide, setLoadingPyodide] = useState(true);
  const pyodideRef = useRef<PyodideInterface | null>(null);

  const lesson = lessons[active];

  // Load Pyodide once on mount
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js";
    script.onload = async () => {
      try {
        const pyodide = await window.loadPyodide({
          indexURL: "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/",
        });
        pyodideRef.current = pyodide;
        setPyodideReady(true);
        setLoadingPyodide(false);
      } catch {
        setLoadingPyodide(false);
      }
    };
    document.head.appendChild(script);
  }, []);

  const handleLessonChange = (index: number) => {
    setActive(index);
    setUserCode(lessons[index].starterCode);
    setOutput("");
    setShowChallenge(false);
  };

  const runCode = async () => {
    if (!pyodideRef.current) {
      setOutput("⚠️ Python engine still loading. Please wait a moment and try again.");
      return;
    }
    setIsRunning(true);
    setOutput("");

    try {
      // Capture stdout
      await pyodideRef.current.runPythonAsync(`
import sys
import io
sys.stdout = io.StringIO()
`);
      await pyodideRef.current.runPythonAsync(userCode);
      const result = await pyodideRef.current.runPythonAsync("sys.stdout.getvalue()");
      setOutput(result as string || "✓ Code ran successfully (no output)");
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setOutput(`❌ Error:\n${errorMsg}`);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Nav */}
      <nav className="flex justify-between items-center px-6 py-4 border-b border-white/10 sticky top-0 bg-[#0a0a0a]/90 backdrop-blur-md z-10">
        <Link href="/" className="text-sm text-gray-400 hover:text-white transition">
          ← Home
        </Link>
        <div className="flex items-center gap-2">
          <span>🐍</span>
          <span className="font-semibold">Python Lab</span>
          {loadingPyodide && (
            <span className="text-xs text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded-full animate-pulse">
              Loading engine...
            </span>
          )}
          {pyodideReady && (
            <span className="text-xs text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">
              ✓ Ready
            </span>
          )}
        </div>
        <span className="text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full">Beginner</span>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-6">

        {/* Sidebar */}
        <div className="lg:w-56 flex-shrink-0">
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-3 px-1">
            {lessons.length} Lessons
          </p>
          <div className="space-y-1">
            {lessons.map((l, i) => (
              <button
                key={i}
                onClick={() => handleLessonChange(i)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition flex items-center gap-2 ${
                  active === i
                    ? "bg-purple-600 text-white"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className={`text-xs px-1.5 py-0.5 rounded font-mono min-w-[24px] text-center ${
                  active === i ? "bg-white/20" : "bg-white/5"
                }`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                {l.title}
              </button>
            ))}
          </div>
        </div>

        {/* Main */}
        <div className="flex-1 space-y-5">

          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${lesson.tagColor}`}>
                {lesson.tag}
              </span>
              <h1 className="text-2xl font-bold mt-2">{lesson.title}</h1>
              <p className="text-gray-400 text-sm mt-1">{lesson.concept}</p>
            </div>
            <span className="text-xs text-gray-500 mt-1">{active + 1} / {lessons.length}</span>
          </div>

          {/* Explanation */}
          <div className="bg-white/3 border border-white/8 rounded-2xl p-5 space-y-2">
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Explanation</p>
            {lesson.explanation.map((item, i) => (
              <div key={i} className={`text-sm rounded-lg px-3 py-2 leading-relaxed ${
                item.type === "note"
                  ? "text-cyan-300 bg-cyan-400/8 border border-cyan-400/20"
                  : item.type === "warning"
                  ? "text-yellow-300 bg-yellow-400/8 border border-yellow-400/20"
                  : "text-gray-300"
              }`}>
                {item.content}
              </div>
            ))}
          </div>

          {/* Code Editor */}
          <div className="rounded-2xl overflow-hidden border border-white/10">
            <div className="flex items-center justify-between bg-[#111] px-4 py-2.5 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                  <div className="w-3 h-3 rounded-full bg-green-500/70" />
                </div>
                <span className="text-xs text-gray-500 font-mono">main.py — editable</span>
              </div>
              <button
                onClick={() => { setUserCode(lesson.starterCode); setOutput(""); }}
                className="text-xs text-gray-500 hover:text-gray-300 transition"
              >
                ↺ Reset
              </button>
            </div>
            <textarea
              value={userCode}
              onChange={(e) => setUserCode(e.target.value)}
              spellCheck={false}
              className="w-full bg-[#0d0d0d] px-5 py-4 text-sm font-mono text-white leading-relaxed resize-none focus:outline-none min-h-[220px]"
              style={{ tabSize: 4 }}
              placeholder="Write your Python code here..."
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={runCode}
              disabled={isRunning || !pyodideReady}
              className="px-5 py-2.5 bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition flex items-center gap-2"
            >
              {isRunning ? "⏳ Running..." : "▶ Run Code"}
            </button>
            <button
              onClick={() => setShowChallenge(!showChallenge)}
              className="px-5 py-2.5 border border-purple-400/40 text-purple-300 hover:bg-purple-400/10 rounded-xl text-sm transition"
            >
              🎯 {showChallenge ? "Hide" : "Show"} Challenge
            </button>
          </div>

          {/* Challenge */}
          {showChallenge && (
            <div className="bg-purple-500/10 border border-purple-400/30 rounded-xl px-5 py-4">
              <p className="text-xs text-purple-400 uppercase tracking-widest mb-2">Your Challenge</p>
              <p className="text-sm text-purple-200">{lesson.challenge}</p>
            </div>
          )}

          {/* Output */}
          {output && (
            <div className="rounded-2xl border border-white/10 overflow-hidden">
              <div className="bg-[#111] px-4 py-2.5 border-b border-white/10 flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${output.startsWith("❌") ? "bg-red-400" : "bg-green-400"}`} />
                <span className="text-xs text-gray-400 font-mono">Output</span>
              </div>
              <pre className={`bg-[#0d0d0d] px-5 py-4 text-sm font-mono leading-relaxed whitespace-pre-wrap ${
                output.startsWith("❌") ? "text-red-300" : "text-green-300"
              }`}>
                {output}
              </pre>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-2 pb-8">
            <button
              onClick={() => handleLessonChange(Math.max(0, active - 1))}
              disabled={active === 0}
              className="px-5 py-2.5 border border-white/15 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5 transition disabled:opacity-30"
            >
              ← Previous
            </button>
            {active < lessons.length - 1 ? (
              <button
                onClick={() => handleLessonChange(active + 1)}
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 rounded-xl text-sm transition"
              >
                Next Lesson →
              </button>
            ) : (
              <Link
                href="/"
                className="px-5 py-2.5 bg-green-600 hover:bg-green-500 rounded-xl text-sm transition text-white"
              >
                🎉 Complete! Back to Home
              </Link>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}