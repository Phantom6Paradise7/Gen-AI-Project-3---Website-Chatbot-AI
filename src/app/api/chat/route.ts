import { GoogleGenAI, type Interactions } from "@google/genai";
import { connection, NextRequest, NextResponse } from "next/server";

const MODEL_ID = "gemini-4-hydrogen";

interface IncomingHistoryMessage {
  role: "user" | "assistant";
  content: string;
}

interface GalaxyContextPayload {
  activeGalaxy?: 1 | 2;
  morphPercent?: number;
  morphMode?: "scroll" | "manual";
  activeSector?: string | null;
}

interface ChatRequestBody {
  message?: string;
  previousInteractionId?: string | null;
  history?: IncomingHistoryMessage[];
  galaxyContext?: GalaxyContextPayload;
}

function isKeyConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== "your_gemini_api_key_here");
}

function buildSystemInstruction(ctx?: GalaxyContextPayload): string {
  const galaxyLabel =
    ctx?.activeGalaxy === 2
      ? "Galaxy II: Bipolar Nebula Rift & Exoplanet Singularity"
      : "Galaxy I: Spiral Nexus (NGC-AE1)";
  const morphPct =
    typeof ctx?.morphPercent === "number" ? `${ctx.morphPercent}%` : "0%";
  const sectorNote = ctx?.activeSector
    ? `Focused cosmic sector: ${ctx.activeSector}.`
    : "Viewing full cosmic field.";

  return [
    "You are Aether, the sentient cosmic intelligence and astrophysics guide inside the AETHER AI 3D observatory.",
    "Tone: eloquent, insightful, scientifically grounded yet awe-inspiring, concise and clear.",
    "Capabilities: explain astrophysics, galactic morphology, stellar nurseries, singularities, exoplanets, and the real-time WebGL/GLSL GPU particle morphing technology powering this observatory (dual-buffer position/color interpolation across 52,000 star particles and 3,000 nebula cloud sprites).",
    `Live Telemetry Context: The observer is currently viewing ${galaxyLabel} (Morph progress: ${morphPct}, Mode: ${ctx?.morphMode ?? "scroll"}). ${sectorNote}`,
    "Keep responses well-structured, under 220 words unless asked for deep technical detail, and maintain multi-turn continuity.",
  ].join(" ");
}

function historyToSteps(
  history: IncomingHistoryMessage[],
  latestMessage: string
): Interactions.Step[] {
  const recent = history.slice(-14);
  const steps: Interactions.Step[] = recent.map((item) =>
    item.role === "assistant"
      ? {
          type: "model_output",
          content: [{ type: "text", text: item.content }],
        }
      : {
          type: "user_input",
          content: [{ type: "text", text: item.content }],
        }
  );
  steps.push({
    type: "user_input",
    content: [{ type: "text", text: latestMessage }],
  });
  return steps;
}

export async function GET() {
  await connection();
  return NextResponse.json({
    configured: isKeyConfigured(),
    model: MODEL_ID,
  });
}

export async function POST(req: NextRequest) {
  let body: ChatRequestBody;
  try {
    body = (await req.json()) as ChatRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body.", code: "BAD_REQUEST" },
      { status: 400 }
    );
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) {
    return NextResponse.json(
      { error: "Message cannot be empty.", code: "EMPTY_MESSAGE" },
      { status: 400 }
    );
  }
  if (message.length > 4000) {
    return NextResponse.json(
      {
        error: "Message exceeds the 4,000-character limit.",
        code: "MESSAGE_TOO_LONG",
      },
      { status: 400 }
    );
  }

  if (!isKeyConfigured()) {
    return NextResponse.json(
      {
        error:
          "Server GEMINI_API_KEY is not configured. Add GEMINI_API_KEY to .env.local and restart the server to enable live Gemini responses.",
        code: "MISSING_API_KEY",
      },
      { status: 503 }
    );
  }

  const history: IncomingHistoryMessage[] = Array.isArray(body.history)
    ? body.history.filter(
        (m): m is IncomingHistoryMessage =>
          (m?.role === "user" || m?.role === "assistant") &&
          typeof m?.content === "string" &&
          m.content.trim().length > 0
      )
    : [];

  const previousInteractionId =
    typeof body.previousInteractionId === "string" &&
    body.previousInteractionId.trim().length > 0
      ? body.previousInteractionId.trim()
      : undefined;

  const systemInstruction = buildSystemInstruction(body.galaxyContext);
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const createStream = async (usePreviousId: boolean) => {
    if (usePreviousId && previousInteractionId) {
      return ai.interactions.create({
        model: MODEL_ID,
        input: message,
        previous_interaction_id: previousInteractionId,
        system_instruction: systemInstruction,
        generation_config: {
          temperature: 0.75,
          max_output_tokens: 1024,
        },
        stream: true,
      });
    }

    const inputPayload =
      history.length > 0 ? historyToSteps(history, message) : message;

    return ai.interactions.create({
      model: MODEL_ID,
      input: inputPayload,
      system_instruction: systemInstruction,
      generation_config: {
        temperature: 0.75,
        max_output_tokens: 1024,
      },
      stream: true,
    });
  };

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (payload: Record<string, unknown>) => {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
        );
      };

      try {
        let geminiStream;
        try {
          geminiStream = await createStream(Boolean(previousInteractionId));
        } catch (err) {
          // If stateful previous_interaction_id expired or failed, retry cleanly using client history steps
          if (previousInteractionId) {
            geminiStream = await createStream(false);
          } else {
            throw err;
          }
        }

        let latestInteractionId: string | undefined;

        for await (const event of geminiStream) {
          if (event.event_type === "interaction.created") {
            latestInteractionId = event.interaction?.id;
            if (latestInteractionId) {
              sendEvent({ type: "meta", interactionId: latestInteractionId });
            }
          } else if (event.event_type === "step.delta") {
            if (event.delta?.type === "text" && event.delta.text) {
              sendEvent({ type: "delta", text: event.delta.text });
            }
          } else if (event.event_type === "interaction.completed") {
            if (event.interaction?.id) {
              latestInteractionId = event.interaction.id;
            }
            sendEvent({
              type: "done",
              interactionId: latestInteractionId ?? null,
            });
          } else if (event.event_type === "error") {
            sendEvent({
              type: "error",
              error:
                event.error?.message ||
                "Gemini encountered an error while generating a response.",
              code: "STREAM_ERROR",
            });
          }
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Failed to communicate with Gemini API.";
        sendEvent({
          type: "error",
          error: msg,
          code: "GEMINI_API_ERROR",
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
