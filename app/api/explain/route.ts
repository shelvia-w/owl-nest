import { NextRequest, NextResponse } from "next/server";
import { buildExplainPrompt } from "@/lib/prompts";
import type { ExplainRequest, GeminiExplanation } from "@/lib/types";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent";

function extractJSON(text: string): string {
  // Strip markdown code fences if present
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) return fenceMatch[1].trim();
  // Find first { to last }
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end !== -1) return text.slice(start, end + 1);
  return text.trim();
}

function validateExplanation(obj: unknown): obj is GeminiExplanation {
  if (!obj || typeof obj !== "object") return false;
  const o = obj as Record<string, unknown>;
  return (
    typeof o.term === "string" &&
    (o.type === "word" || o.type === "expression") &&
    typeof o.simpleMeaning === "string" &&
    typeof o.contextExplanation === "string" &&
    typeof o.exampleSentence === "string" &&
    typeof o.tone === "string"
  );
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { success: false, error: "Gemini API key is not configured." },
      { status: 503 }
    );
  }

  let body: ExplainRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request body." },
      { status: 400 }
    );
  }

  const { term } = body;
  if (!term || typeof term !== "string" || term.trim().length === 0) {
    return NextResponse.json(
      { success: false, error: "Please provide a word or expression." },
      { status: 400 }
    );
  }

  const prompt = buildExplainPrompt(term.trim());

  let geminiRes: Response;
  try {
    geminiRes = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 1024,
        },
      }),
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Could not reach Gemini API.", rateLimited: false },
      { status: 503 }
    );
  }

  if (geminiRes.status === 429) {
    const errorText = await geminiRes.text().catch(() => "");
    console.error("Gemini quota error:", errorText);

    let errorMessage = "Gemini quota exceeded.";
    try {
      const errorJson = JSON.parse(errorText) as {
        error?: {
          message?: string;
          details?: {
            violations?: {
              quotaMetric?: string;
              quotaId?: string;
              quotaValue?: string;
            }[];
          }[];
        };
      };
      const violation = errorJson.error?.details
        ?.flatMap((detail) => detail.violations ?? [])
        ?.[0];
      const quotaDetail = violation?.quotaId ?? violation?.quotaMetric;
      if (quotaDetail) {
        errorMessage = `Gemini quota exceeded: ${quotaDetail}.`;
      } else if (errorJson.error?.message) {
        errorMessage = errorJson.error.message;
      }
    } catch {
      if (errorText) {
        errorMessage = errorText;
      }
    }

    return NextResponse.json(
      { success: false, error: errorMessage, rateLimited: true },
      { status: 429 }
    );
  }

  if (!geminiRes.ok) {
    const errorText = await geminiRes.text().catch(() => "");
    console.error("Gemini error:", geminiRes.status, errorText);
    return NextResponse.json(
      { success: false, error: "Gemini returned an error.", rateLimited: false },
      { status: 502 }
    );
  }

  let geminiData: unknown;
  try {
    geminiData = await geminiRes.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to parse Gemini response." },
      { status: 502 }
    );
  }

  const rawText: string =
    (geminiData as { candidates?: { content?: { parts?: { text?: string }[] } }[] })
      ?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

  if (!rawText) {
    return NextResponse.json(
      { success: false, error: "Gemini returned an empty response." },
      { status: 502 }
    );
  }

  let explanation: unknown;
  try {
    explanation = JSON.parse(extractJSON(rawText));
  } catch {
    return NextResponse.json(
      { success: false, error: "Could not parse Gemini's response as JSON." },
      { status: 502 }
    );
  }

  if (!validateExplanation(explanation)) {
    return NextResponse.json(
      { success: false, error: "Gemini response was missing required fields." },
      { status: 502 }
    );
  }

  // Ensure arrays are arrays
  const safeExplanation = explanation as unknown as Record<string, unknown>;
  if (!Array.isArray(safeExplanation.similarExpressions)) {
    safeExplanation.similarExpressions = [];
  }
  if (typeof safeExplanation.memoryTip !== "string") {
    safeExplanation.memoryTip = "";
  }

  return NextResponse.json({ success: true, data: explanation });
}
