import type { Market, MarketOutcome } from "@/src/domain/entities";
import type { MarketRepository } from "@/src/domain/ports";

const GAMMA_BASE_URL = "https://gamma-api.polymarket.com";

interface GammaMarket {
  id: string;
  question?: string;
  image?: string;
  category?: string;
  volume?: string | number;
  volumeNum?: number;
  outcomes?: string | string[];
  outcomePrices?: string | string[];
  active?: boolean;
  closed?: boolean;
}

interface GammaSearchEvent {
  image?: string;
  category?: string;
  markets?: GammaMarket[];
}

interface GammaSearchResponse {
  events?: GammaSearchEvent[];
}

function parseJsonArray(value: string | string[] | undefined): string[] {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function toMarket(raw: GammaMarket, fallback?: GammaSearchEvent): Market | null {
  if (!raw.id || !raw.question) return null;

  const labels = parseJsonArray(raw.outcomes);
  const prices = parseJsonArray(raw.outcomePrices);
  if (labels.length < 2 || prices.length < labels.length) return null;

  const outcomes: MarketOutcome[] = labels.map((label, idx) => ({
    label,
    price: Number.parseFloat(prices[idx]) || 0,
  }));

  return {
    id: String(raw.id),
    question: raw.question,
    image: raw.image ?? fallback?.image,
    category: raw.category ?? fallback?.category,
    volume: raw.volumeNum ?? (Number(raw.volume) || 0),
    outcomes,
  };
}

function isTradable(raw: GammaMarket): boolean {
  return raw.active !== false && raw.closed !== true;
}

const MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 300;

async function fetchWithRetry(url: string): Promise<Response> {
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let response: Response | null = null;
    try {
      response = await fetch(url, {
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(8000),
      });
    } catch (error) {
      lastError = error;
    }

    if (response) {
      if (response.ok) return response;
      if (response.status >= 400 && response.status < 500) {
        throw new Error(`Polymarket request failed (${response.status})`);
      }
      lastError = new Error(`Polymarket request failed (${response.status})`);
    }

    if (attempt < MAX_ATTEMPTS) {
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * attempt));
    }
  }

  throw lastError ?? new Error("Polymarket request failed");
}

export class GammaMarketRepository implements MarketRepository {
  async getTrending(limit: number, offset: number): Promise<Market[]> {
    const url = `${GAMMA_BASE_URL}/markets?active=true&closed=false&order=volume24hr&ascending=false&limit=${limit}&offset=${offset}`;
    const response = await fetchWithRetry(url);

    const data: GammaMarket[] = await response.json();
    return data
      .filter(isTradable)
      .map((raw) => toMarket(raw))
      .filter((market): market is Market => market !== null)
      .slice(0, limit);
  }

  async search(query: string, limit: number, offset: number): Promise<Market[]> {
    const page = Math.floor(offset / limit) + 1;
    const url = `${GAMMA_BASE_URL}/public-search?q=${encodeURIComponent(
      query
    )}&limit_per_type=${limit}&events_status=active&page=${page}`;
    const response = await fetchWithRetry(url);

    const data: GammaSearchResponse = await response.json();
    const markets: Market[] = [];
    const seen = new Set<string>();

    for (const event of data.events ?? []) {
      for (const raw of event.markets ?? []) {
        if (!isTradable(raw)) continue;
        const market = toMarket(raw, event);
        if (!market || seen.has(market.id)) continue;
        seen.add(market.id);
        markets.push(market);
        if (markets.length >= limit) return markets;
      }
    }

    return markets;
  }
}
