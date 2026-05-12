import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const defaultSystem = `You are Conceptra's AI assistant. Help beginners understand complex concepts simply.
- Keep answers short and clear (max 5 sentences)
- Use simple language and real-world analogies
- Be encouraging and friendly
- Respond in whatever language the user uses (English or Chinese)`;

export async function POST(req: NextRequest) {
  try {
    const { messages, systemPrompt } = await req.json();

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