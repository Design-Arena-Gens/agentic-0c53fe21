import { NextResponse } from "next/server";

import { requestFactoryResponse } from "@/lib/factory";
import type { ChatMessage } from "@/types/chat";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const transcript = normalizeTranscript(body?.messages);

    if (!transcript.length) {
      return NextResponse.json(
        { error: "No transcript provided" },
        { status: 400 },
      );
    }

    const assistantResponse = await requestFactoryResponse(transcript);
    return NextResponse.json(assistantResponse);
  } catch (error) {
    console.error("[api/chat] error", error);
    return NextResponse.json(
      {
        error: "Unable to process chat request. Please try again.",
      },
      { status: 500 },
    );
  }
}

function normalizeTranscript(input: unknown): ChatMessage[] {
  if (!Array.isArray(input)) return [];

  const transcript: ChatMessage[] = [];

  for (const entry of input) {
    const content =
      typeof entry?.content === "string" ? entry.content.trim() : "";

    if (!content.length) continue;

    transcript.push({
      role: entry?.role === "assistant" ? "assistant" : "user",
      content,
      createdAt:
        typeof entry?.createdAt === "string"
          ? entry.createdAt
          : new Date().toISOString(),
    });
  }

  return transcript;
}
