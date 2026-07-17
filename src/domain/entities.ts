export interface MarketOutcome {
  label: string;
  price: number;
}

export interface Market {
  id: string;
  question: string;
  image?: string;
  category?: string;
  volume: number;
  outcomes: MarketOutcome[];
}

export type PredictionSource = "ai" | "implied-odds";

export interface Prediction {
  outcome: string;
  confidence: number;
  reasoning: string;
  source: PredictionSource;
}

export interface Bet {
  id: string;
  marketId: string;
  question: string;
  outcome: string;
  amount: number;
  price: number;
  shares: number;
  potentialPayout: number;
  placedAt: string;
}

export interface Wallet {
  balance: number;
  bets: Bet[];
}
