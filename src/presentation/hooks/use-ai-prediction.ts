"use client";

import { useCallback, useState } from "react";
import type { Market, Prediction } from "@/src/domain/entities";

interface UseAiPredictionResult {
  predictions: Record<string, Prediction>;
  loadingMarketId: string | null;
  error: string | null;
  requestPrediction: (market: Market) => Promise<void>;
}

export function useAiPrediction(): UseAiPredictionResult {
  const [predictions, setPredictions] = useState<Record<string, Prediction>>({});
  const [loadingMarketId, setLoadingMarketId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestPrediction = useCallback(async (market: Market) => {
    setLoadingMarketId(market.id);
    setError(null);
    try {
      const res = await fetch("/api/ai-predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(market),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error ?? "Failed to get a prediction.");
      }
      setPredictions((prev) => ({ ...prev, [market.id]: data }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to get a prediction.");
    } finally {
      setLoadingMarketId(null);
    }
  }, []);

  return { predictions, loadingMarketId, error, requestPrediction };
}
