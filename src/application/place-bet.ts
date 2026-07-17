import type { Bet, Market, MarketOutcome } from "@/src/domain/entities";

export type PlaceBetResult =
  | { ok: true; bet: Bet; newBalance: number }
  | { ok: false; error: string };

export function placeBet(params: {
  balance: number;
  market: Market;
  outcome: MarketOutcome;
  amount: number;
}): PlaceBetResult {
  const { balance, market, outcome, amount } = params;

  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: "Bet amount must be greater than zero." };
  }
  if (amount > balance) {
    return { ok: false, error: "Insufficient balance in your test wallet." };
  }
  if (outcome.price <= 0 || outcome.price >= 1) {
    return { ok: false, error: "This outcome is not tradable right now." };
  }

  const shares = amount / outcome.price;
  const bet: Bet = {
    id: `${market.id}-${Date.now()}`,
    marketId: market.id,
    question: market.question,
    outcome: outcome.label,
    amount,
    price: outcome.price,
    shares,
    potentialPayout: shares,
    placedAt: new Date().toISOString(),
  };

  return { ok: true, bet, newBalance: balance - amount };
}
