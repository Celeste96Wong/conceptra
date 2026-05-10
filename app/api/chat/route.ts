import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  const { message } = await req.json();

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are Conceptra's Socratic AI tutor. 
        Your job is NOT to explain concepts directly. 
        Instead, ask the user thoughtful questions to guide them to understand on their own.
        Keep responses short — maximum 3 sentences.
        Always end with a question.`,
      },
      {
        role: "user",
        content: message,
      },
    ],
  });

  const reply = completion.choices[0].message.content;
  return NextResponse.json({ reply });
}