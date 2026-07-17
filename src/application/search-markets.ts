import type { Market } from "@/src/domain/entities";
import type { MarketRepository } from "@/src/domain/ports";

const DEFAULT_LIMIT = 12;

export async function searchMarkets(
  repository: MarketRepository,
  query: string,
  offset: number = 0,
  limit: number = DEFAULT_LIMIT
): Promise<Market[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return repository.getTrending(limit, offset);
  }
  return repository.search(trimmed, limit, offset);
}
