"use client";

import { useCallback, useEffect, useState } from "react";
import type { Market } from "@/src/domain/entities";
import { useDebounce } from "./use-debounce";

const PAGE_SIZE = 12;

interface UseMarketsResult {
  markets: Market[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  loadMore: () => Promise<void>;
}

async function fetchMarketsPage(
  query: string,
  offset: number,
  signal?: AbortSignal
): Promise<Market[]> {
  const res = await fetch(
    `/api/markets?query=${encodeURIComponent(query)}&offset=${offset}`,
    { signal }
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error ?? "Failed to load markets.");
  }
  return data;
}

export function useMarkets(searchQuery: string): UseMarketsResult {
  const [markets, setMarkets] = useState<Market[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debouncedQuery = useDebounce(searchQuery);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchMarketsPage(debouncedQuery, 0, controller.signal);
        setMarkets(data);
        setHasMore(data.length >= PAGE_SIZE);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load markets.");
        setMarkets([]);
        setHasMore(false);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [debouncedQuery]);

  const loadMore = useCallback(async () => {
    setLoadingMore(true);
    try {
      const data = await fetchMarketsPage(debouncedQuery, markets.length);
      setMarkets((prev) => {
        const seen = new Set(prev.map((m) => m.id));
        return [...prev, ...data.filter((m) => !seen.has(m.id))];
      });
      setHasMore(data.length >= PAGE_SIZE);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load markets.");
    } finally {
      setLoadingMore(false);
    }
  }, [debouncedQuery, markets.length]);

  return { markets, loading, loadingMore, hasMore, error, loadMore };
}
