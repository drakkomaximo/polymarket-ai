import type { MarketRepository, PredictionService } from "@/src/domain/ports";
import { GammaMarketRepository } from "./polymarket/gamma-market.repository";
import { GroqPredictionService } from "./ai/groq-prediction.service";
import { ImpliedOddsPredictionService } from "./ai/implied-odds-prediction.service";

let marketRepository: MarketRepository | null = null;
let predictionServices: PredictionService[] | null = null;

export function getMarketRepository(): MarketRepository {
  if (!marketRepository) {
    marketRepository = new GammaMarketRepository();
  }
  return marketRepository;
}

export function getPredictionServices(): PredictionService[] {
  if (!predictionServices) {
    const services: PredictionService[] = [];
    const groqApiKey = process.env.GROQ_API_KEY;
    if (groqApiKey) {
      services.push(new GroqPredictionService(groqApiKey));
    }
    services.push(new ImpliedOddsPredictionService());
    predictionServices = services;
  }
  return predictionServices;
}
