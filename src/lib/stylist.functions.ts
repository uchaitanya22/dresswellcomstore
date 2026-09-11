import { createServerFn } from "@tanstack/react-start";
import { streamText } from "ai";
import { z } from "zod";
import { createLovableResponsesProvider } from "./ai-gateway.server";

const PieceSchema = z.object({
  role: z.string(),
  name: z.string(),
  details: z.string(),
  imageUrl: z.string().url().nullable(),
});

const CandidateSchema = z.object({
  key: z.string(),
  ruleScore: z.number(),
  pieces: z.array(PieceSchema).min(2).max(4),
});

const InputSchema = z.object({
  occasion: z.string(),
  style: z.string(),
  weather: z.string(),
  preferences: z.string(),
  candidates: z.array(CandidateSchema).min(1).max(3),
});

export interface StylistRefinement {
  key: string;
  adjustment: number;
  verdict: string;
  tip: string;
}

const SYSTEM = `You are a senior fashion stylist reviewing outfit suggestions.
You can SEE the actual garment photos, so judge what is really there: fabric, cut, formality,
proportion, texture, colour temperature, how the pieces read together as a silhouette.
A rule-based engine already scored each outfit out of 100 from tags alone. Your job is to correct it
with real styling judgement (colour theory, formality matching, proportion/balance, texture mixing,
seasonality) and to note anything the photos reveal that the tags miss.

Return ONLY a JSON object, no prose, no markdown fences, in this exact shape:
{"outfits":[{"key":"<candidate key>","adjustment":<integer -15..15>,"verdict":"<max 22 words on how it actually looks>","tip":"<max 18 words, one concrete styling tweak>"}]}
Include one entry per candidate, using its exact key.`;

export const refineOutfits = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }): Promise<StylistRefinement[]> => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("AI is not configured for this app yet.");

    const provider = createLovableResponsesProvider(key);

    const content: Array<
      { type: "text"; text: string } | { type: "image"; image: URL }
    > = [
      {
        type: "text",
        text: `Occasion: ${data.occasion}\nStyle goal: ${data.style}\nWeather: ${data.weather}\nWearer preferences: ${data.preferences}`,
      },
    ];

    for (const c of data.candidates) {
      content.push({
        type: "text",
        text: `\nCandidate key: ${c.key} (rule score ${c.ruleScore}/100)\n${c.pieces
          .map((p) => `- ${p.role}: ${p.name} — ${p.details}`)
          .join("\n")}\nPhotos for ${c.key} follow, in that order:`,
      });
      for (const p of c.pieces) {
        if (!p.imageUrl) continue;
        try {
          content.push({ type: "image", image: new URL(p.imageUrl) });
        } catch {
          /* skip unusable image */
        }
      }
    }

    const result = streamText({
      model: provider.responses("openai/gpt-6-astra"),
      system: SYSTEM,
      messages: [{ role: "user", content }],
      providerOptions: {
        openai: {
          forceReasoning: true,
          reasoningEffort: "low",
          reasoningSummary: "auto",
          store: false,
        },
      },
    });

    const text = await result.text;
    return parseRefinements(text, data.candidates.map((c) => c.key));
  });

function parseRefinements(text: string, keys: string[]): StylistRefinement[] {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(text.slice(start, end + 1));
  } catch {
    return [];
  }
  const list = (parsed as { outfits?: unknown[] })?.outfits;
  if (!Array.isArray(list)) return [];
  const out: StylistRefinement[] = [];
  for (const raw of list) {
    const o = raw as Record<string, unknown>;
    const k = typeof o["key"] === "string" ? (o["key"] as string) : "";
    if (!keys.includes(k)) continue;
    const adj = Number(o["adjustment"]);
    out.push({
      key: k,
      adjustment: Number.isFinite(adj) ? Math.max(-15, Math.min(15, Math.round(adj))) : 0,
      verdict: typeof o["verdict"] === "string" ? (o["verdict"] as string) : "",
      tip: typeof o["tip"] === "string" ? (o["tip"] as string) : "",
    });
  }
  return out;
}
