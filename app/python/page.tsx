"use client";

import { useState } from "react";
import Link from "next/link";

const lessons = [
  {
    id: 1,
    title: "Hello, World!",
    tag: "Getting Started",
    tagColor: "text-green-400 bg-green-400/10",
    concept: "Your very first Python program.",
    explanation: [
      { type: "text", content: "Python is one of the most beginner-friendly programming languages." },
      { type: "text", content: "The print() function tells Python to display something on the screen." },
      { type: "note", content: "💡 Tip: Everything inside the quotes \" \" is called a string — it's just text." },
    ],
    starterCode: `# This is a comment — Python ignores it\n# Comments help explain your code\n\nprint("Hello, World!")\nprint("My name is ____")\n\n# Try changing the text inside the quotes!`,
    expectedOutput: `Hello, World!\nMy name is ____`,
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
      { type: "text", content: "You create a variable by writing: name = value" },
      { type: "note", content: "💡 Tip: Variable names cannot have spaces. Use underscore: my_name" },
      { type: "warning", content: "⚠️ Python is case-sensitive. 'Name' and 'name' are different variables!" },
    ],
    starterCode: `# Create variables\nname = "Alice"\nage = 20\ncity = "Kuala Lumpur"\n\n# Print them\nprint(name)\nprint(age)\nprint(city)\n\n# Try changing the values above!`,
    expectedOutput: `Alice\n20\nKuala Lumpur`,
    challenge: "Add a new variable called 'favorite_color' and print it.",
  },
  {
    id: 3,
    title: "Data Types",
    tag: "Types of Data",
    tagColor: "text-cyan-400 bg-cyan-400/10",
    concept: "Python has different types of data.",
    explanation: [
      { type: "text", content: "String (str) — text, written in quotes: \"hello\"" },
      { type: "text", content: "Integer (int) — whole numbers: 42" },
      { type: "text", content: "Float (float) — decimal numbers: 3.14" },
      { type: "text", content: "Boolean (bool) — True or False only" },
      { type: "note", content: "💡 Tip: Use type() to check what type a variable is." },
    ],
    starterCode: `# Different data types\nname = "Alice"        # String\nage = 20              # Integer  \nheight = 1.65         # Float\nis_student = True     # Boolean\n\n# Check types\nprint(type(name))\nprint(type(age))\nprint(type(height))\nprint(type(is_student))`,
    expectedOutput: `<class 'str'>\n<class 'int'>\n<class 'float'>\n<class 'bool'>`,
    challenge: "Create a variable called 'gpa' with value 3.75 and print its type.",
  },
  {
    id: 4,
    title: "String Operations",
    tag: "Working with Text",
    tagColor: "text-yellow-400 bg-yellow-400/10",
    concept: "You can do many useful things with strings.",
    explanation: [
      { type: "text", content: "You can join strings together using + (this is called concatenation)." },
      { type: "text", content: "f-strings are a cleaner way to combine variables with text." },
      { type: "note", content: "💡 Tip: f-strings start with the letter f before the quote: f\"Hello {name}\"" },
    ],
    starterCode: `first = "Hello"\nlast = "World"\n\n# Method 1: concatenation\nresult1 = first + " " + last\nprint(result1)\n\n# Method 2: f-string (recommended)\nname = "Alice"\nage = 20\nresult2 = f"My name is {name} and I am {age} years old."\nprint(result2)\n\n# String methods\nword = "python"\nprint(word.upper())    # PYTHON\nprint(word.capitalize()) # Python`,
    expectedOutput: `Hello World\nMy name is Alice and I am 20 years old.\nPYTHON\nPython`,
    challenge: "Create an f-string that says: 'I am learning Python in [your city]!'",
  },
  {
    id: 5,
    title: "If / Else",
    tag: "Making Decisions",
    tagColor: "text-orange-400 bg-orange-400/10",
    concept: "Conditions let your program make decisions.",
    explanation: [
      { type: "text", content: "if checks a condition. If it's True, run the indented code." },
      { type: "text", content: "elif means 'else if' — check another condition." },
      { type: "text", content: "else runs if none of the above conditions were True." },
      { type: "warning", content: "⚠️ Indentation matters in Python! Always use 4 spaces inside if/else blocks." },
    ],
    starterCode: `score = 75\n\nif score >= 90:\n    print("Grade: A — Excellent!")\nelif score >= 80:\n    print("Grade: B — Good job!")\nelif score >= 70:\n    print("Grade: C — Keep going!")\nelse:\n    print("Grade: F — Let's study harder!")\n\n# Try changing the score value above`,
    expectedOutput: `Grade: C — Keep going!`,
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
      { type: "text", content: "range(5) means: numbers 0, 1, 2, 3, 4 — 5 numbers total." },
      { type: "text", content: "range(1, 6) means: numbers 1, 2, 3, 4, 5 — starting from 1." },
      { type: "note", content: "💡 Tip: The variable i (or any name) takes each value one by one." },
    ],
    starterCode: `# Count from 1 to 5\nfor i in range(1, 6):\n    print(f"Number: {i}")\n\nprint("---")\n\n# Loop through a list\nfruits = ["apple", "banana", "mango"]\nfor fruit in fruits:\n    print(f"I like {fruit}")`,
    expectedOutput: `Number: 1\nNumber: 2\nNumber: 3\nNumber: 4\nNumber: 5\n---\nI like apple\nI like banana\nI like mango`,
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
      { type: "warning", content: "⚠️ Always make sure your loop will eventually stop! Infinite loops will crash your program." },
      { type: "note", content: "💡 Tip: count += 1 means 'add 1 to count'. It's short for count = count + 1" },
    ],
    starterCode: `count = 1\n\nwhile count <= 5:\n    print(f"Count is: {count}")\n    count += 1  # Important: increase count!\n\nprint("Loop finished!")`,
    expectedOutput: `Count is: 1\nCount is: 2\nCount is: 3\nCount is: 4\nCount is: 5\nLoop finished!`,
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
      { type: "text", content: "Parameters are inputs you can pass into the function." },
      { type: "text", content: "return sends a value back to wherever the function was called." },
      { type: "note", content: "💡 Tip: Functions help you avoid repeating code. Write once, use many times." },
    ],
    starterCode: `# Simple function\ndef greet(name):\n    print(f"Hello, {name}! Welcome to Conceptra.")\n\ngreet("Alice")\ngreet("Bob")\n\n# Function that returns a value\ndef add(a, b):\n    return a + b\n\nresult = add(10, 5)\nprint(f"10 + 5 = {result}")`,
    expectedOutput: `Hello, Alice! Welcome to Conceptra.\nHello, Bob! Welcome to Conceptra.\n10 + 5 = 15`,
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
      { type: "text", content: "You access items by index — the first item is index 0." },
      { type: "text", content: "append() adds an item to the end. remove() deletes an item." },
      { type: "note", content: "💡 Tip: len(my_list) tells you how many items are in the list." },
    ],
    starterCode: `# Create a list\nstudents = ["Alice", "Bob", "Charlie"]\n\n# Access by index\nprint(students[0])   # First item\nprint(students[-1])  # Last item\n\n# Add and remove\nstudents.append("Diana")\nprint(students)\n\nstudents.remove("Bob")\nprint(students)\n\n# Length\nprint(f"Total students: {len(students)}")`,
    expectedOutput: `Alice\nCharlie\n['Alice', 'Bob', 'Charlie', 'Diana']\n['Alice', 'Charlie', 'Diana']\nTotal students: 3`,
    challenge: "Create a list of 3 of your favorite foods and print each one using a for loop.",
  },
  {
    id: 10,
    title: "Mini Project: Calculator",
    tag: "🎉 Final Project",
    tagColor: "text-purple-400 bg-purple-400/10",
    concept: "Put everything together — build a simple calculator!",
    explanation: [
      { type: "text", content: "This project uses: variables, functions, if/else, and print." },
      { type: "text", content: "A function is created for each math operation." },
      { type: "note", content: "💡 You've learned all the pieces. Now let's build something real!" },
    ],
    starterCode: `# Simple Calculator\n\ndef add(a, b):\n    return a + b\n\ndef subtract(a, b):\n    return a - b\n\ndef multiply(a, b):\n    return a * b\n\ndef divide(a, b):\n    if b == 0:\n        return "Error: Cannot divide by zero!"\n    return a / b\n\n# Test the calculator\nnum1 = 10\nnum2 = 3\n\nprint(f"{num1} + {num2} = {add(num1, num2)}")\nprint(f"{num1} - {num2} = {subtract(num1, num2)}")\nprint(f"{num1} × {num2} = {multiply(num1, num2)}")\nprint(f"{num1} ÷ {num2} = {divide(num1, num2):.2f}")\nprint(f"{num1} ÷ 0 = {divide(num1, 0)}")`,
    expectedOutput: `10 + 3 = 13\n10 - 3 = 7\n10 × 3 = 30\n10 ÷ 3 = 3.33\n10 ÷ 0 = Error: Cannot divide by zero!`,
    challenge: "Add a power function: power(a, b) that returns a to the power of b.",
  },
];

export default function PythonPage() {
  const [active, setActive] = useState(0);
  const [userCode, setUserCode] = useState(lessons[0].starterCode);
  const [showOutput, setShowOutput] = useState(false);
  const [showChallenge, setShowChallenge] = useState(false);

  const lesson = lessons[active];

  const handleLessonChange = (index: number) => {
    setActive(index);
    setUserCode(lessons[index].starterCode);
    setShowOutput(false);
    setShowChallenge(false);
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Nav */}
      <nav className="flex justify-between items-center px-6 py-4 border-b border-white/10 sticky top-0 bg-[#0a0a0a]/90 backdrop-blur-md z-10">
        <Link href="/" className="text-sm text-gray-400 hover:text-white transition">
          ← Home
        </Link>
        <span className="font-semibold">🐍 Python Lab</span>
        <span className="text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full">Beginner</span>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-6">

        {/* Sidebar */}
        <div className="lg:w-60 flex-shrink-0">
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-3 px-1">
            {lessons.length} Lessons
          </p>
          <div className="space-y-1.5">
            {lessons.map((l, i) => (
              <button
                key={i}
                onClick={() => handleLessonChange(i)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition flex items-center gap-2 ${
                  active === i
                    ? "bg-purple-600 text-white"
                    : "text-gray-400 hover:bg-white/8 hover:text-white"
                }`}
              >
                <span className={`text-xs px-1.5 py-0.5 rounded font-mono ${active === i ? "bg-white/20" : "bg-white/5"}`}>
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
            <span className="text-xs text-gray-500">{active + 1} / {lessons.length}</span>
          </div>

          {/* Explanation */}
          <div className="bg-white/3 border border-white/8 rounded-2xl p-5 space-y-2.5">
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Explanation</p>
            {lesson.explanation.map((item, i) => (
              <div key={i} className={`text-sm rounded-lg px-3 py-2 ${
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
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                  <div className="w-3 h-3 rounded-full bg-green-500/70" />
                </div>
                <span className="text-xs text-gray-500 font-mono ml-2">main.py</span>
              </div>
              <button
                onClick={() => { setUserCode(lesson.starterCode); setShowOutput(false); }}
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
            />
          </div>

          {/* Run button */}
          <div className="flex gap-3">
            <button
              onClick={() => setShowOutput(true)}
              className="px-5 py-2.5 bg-green-600 hover:bg-green-500 text-white rounded-xl text-sm font-medium transition flex items-center gap-2"
            >
              ▶ Run Code
            </button>
            <button
              onClick={() => setShowChallenge(!showChallenge)}
              className="px-5 py-2.5 border border-purple-400/40 text-purple-300 hover:bg-purple-400/10 rounded-xl text-sm transition"
            >
              🎯 Challenge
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
          {showOutput && (
            <div className="rounded-2xl border border-white/10 overflow-hidden">
              <div className="bg-[#111] px-4 py-2.5 border-b border-white/10 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400" />
                <span className="text-xs text-gray-400 font-mono">Output</span>
              </div>
              <pre className="bg-[#0d0d0d] px-5 py-4 text-sm text-green-300 font-mono leading-relaxed whitespace-pre-wrap">
                {lesson.expectedOutput}
              </pre>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-2 pb-8">
            <button
              onClick={() => handleLessonChange(Math.max(0, active - 1))}
              disabled={active === 0}
              className="px-5 py-2.5 border border-white/15 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/8 transition disabled:opacity-30"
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