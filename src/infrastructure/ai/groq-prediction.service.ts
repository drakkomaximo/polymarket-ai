import Groq from "groq-sdk";
import type { Market, Prediction } from "@/src/domain/entities";
import type { PredictionService } from "@/src/domain/ports";

const MODEL = "llama-3.1-8b-instant";

export class GroqPredictionService implements PredictionService {
  private readonly client: Groq;

  constructor(apiKey: string) {
    this.client = new Groq({ apiKey });
  }

  async predict(market: Market): Promise<Prediction> {
    const outcomeList = market.outcomes
      .map((o) => `"${o.label}" (current price: $${o.price.toFixed(2)})`)
      .join(", ");

    const prompt = `You are an expert prediction-market analyst.
Analyze this Polymarket market and recommend one outcome.

Market question: "${market.question}"
Outcomes: ${outcomeList}

The prices already reflect the market consensus. Do NOT simply pick the highest-priced outcome: reason independently about the question using your knowledge, then decide whether the consensus is right or whether the cheaper outcome is undervalued and offers better expected value.

Respond ONLY with a JSON object using this exact schema:
{"outcome": "<one of the outcome labels, exactly as written>", "confidence": <integer 0-100>, "reasoning": "<max 2 sentences, plain text>"}`;

    const completion = await this.client.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: MODEL,
      max_tokens: 200,
      temperature: 0.4,
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error("Empty response from Groq");
    }

    const parsed = JSON.parse(content) as {
      outcome?: string;
      confidence?: number;
      reasoning?: string;
    };

    const outcome = market.outcomes.find(
      (o) => o.label.toLowerCase() === String(parsed.outcome).toLowerCase()
    );
    if (!outcome || typeof parsed.reasoning !== "string") {
      throw new Error("Groq returned an invalid prediction payload");
    }

    return {
      outcome: outcome.label,
      confidence: Math.min(100, Math.max(0, Math.round(parsed.confidence ?? 50))),
      reasoning: parsed.reasoning.trim(),
      source: "ai",
    };
  }
}
