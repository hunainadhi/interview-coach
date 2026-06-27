import { streamText } from "ai";
import { getModel } from "@/lib/ai";
import { buildInterviewerPrompt } from "@/lib/prompts";
import type { InterviewProfile } from "@/lib/types";

interface UIMessagePart {
  type: string;
  text?: string;
}

interface IncomingMessage {
  role: "user" | "assistant" | "system";
  content?: string;
  parts?: UIMessagePart[];
}

function extractContent(msg: IncomingMessage): string {
  if (msg.content) return msg.content;
  if (msg.parts) {
    return msg.parts
      .filter((p) => p.type === "text" && p.text)
      .map((p) => p.text!)
      .join("");
  }
  return "";
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const profile = body.profile as InterviewProfile;
    const roundType = (body.roundType || "Behavioral") as string;
    const rawMessages = (body.messages || []) as IncomingMessage[];

    const messages = rawMessages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: extractContent(m),
      }));

    const systemPrompt = buildInterviewerPrompt(profile, roundType, profile?.resume);

    const result = streamText({
      model: getModel(),
      system: systemPrompt,
      messages,
      providerOptions: {
        minimax: { thinking: { type: "disabled" } },
      },
    });

    return result.toUIMessageStreamResponse();
  } catch (err) {
    console.error("Chat error:", err);
    return new Response("Failed to process chat", { status: 500 });
  }
}
