import type { Market, Prediction } from "./entities";

export interface MarketRepository {
  getTrending(limit: number, offset: number): Promise<Market[]>;
  search(query: string, limit: number, offset: number): Promise<Market[]>;
}

export interface PredictionService {
  predict(market: Market): Promise<Prediction>;
}
