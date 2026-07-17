import type { Market, Prediction } from "@/src/domain/entities";
import type { PredictionService } from "@/src/domain/ports";

export async function getPrediction(
  services: PredictionService[],
  market: Market
): Promise<Prediction> {
  let lastError: unknown = null;

  for (const service of services) {
    try {
      return await service.predict(market);
    } catch (error) {
      lastError = error;
      console.error("Prediction service failed, trying next:", error);
    }
  }

  throw lastError ?? new Error("No prediction service available");
}
