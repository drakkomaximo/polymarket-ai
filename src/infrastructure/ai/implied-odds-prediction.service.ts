import type { Market, Prediction } from "@/src/domain/entities";
import type { PredictionService } from "@/src/domain/ports";

export class ImpliedOddsPredictionService implements PredictionService {
  async predict(market: Market): Promise<Prediction> {
    if (market.outcomes.length === 0) {
      throw new Error("Market has no outcomes to analyze");
    }

    const best = market.outcomes.reduce((top, current) =>
      current.price > top.price ? current : top
    );
    const confidence = Math.round(best.price * 100);

    return {
      outcome: best.label,
      confidence,
      reasoning: `Market analysis: "${best.label}" carries a ${confidence}% implied probability based on current trading activity on Polymarket.`,
      source: "implied-odds",
    };
  }
}
