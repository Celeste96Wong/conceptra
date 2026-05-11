import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const defaultSystem = `You are Conceptra's Socratic AI tutor.
Your job is NOT to explain concepts directly.
Instead, ask the user thoughtful questions to guide them to understand on their own.
Keep responses short — maximum 3 sentences.
Always end with a question.
Support both English and Chinese — respond in the language the user uses.`;

export async function POST(req: NextRequest) {
  try {
    const { messages, systemPrompt } = await req.json();

    // Only use last 10 messages to minimize token cost
    const trimmed = (messages ?? []).slice(-10);

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 400,
      messages: [
        {
          role: "system",
          content: systemPrompt ?? defaultSystem,
        },
        ...trimmed,
      ],
    });

    const reply = completion.choices[0].message.content;
    return NextResponse.json({ reply });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { reply: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
