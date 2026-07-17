"use client";

import { Loader2, SearchX, ServerCrash } from "lucide-react";
import type { Market, MarketOutcome, Prediction } from "@/src/domain/entities";
import { MarketCard } from "./market-card";

interface MarketGridProps {
  markets: Market[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  predictions: Record<string, Prediction>;
  aiLoadingMarketId: string | null;
  onSelectOutcome: (market: Market, outcome: MarketOutcome) => void;
  onRequestPrediction: (market: Market) => void;
  onLoadMore: () => void;
}

export function MarketGrid({
  markets,
  loading,
  loadingMore,
  hasMore,
  error,
  predictions,
  aiLoadingMarketId,
  onSelectOutcome,
  onRequestPrediction,
  onLoadMore,
}: MarketGridProps) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="animate-spin text-blue-500 mb-4" size={40} />
        <p className="text-slate-500 dark:text-slate-400">Loading markets from Polymarket...</p>
      </div>
    );
  }

  if (error && markets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <ServerCrash className="text-red-500 dark:text-red-400 mb-4" size={40} />
        <p className="text-slate-700 dark:text-slate-300 font-medium mb-1">Something went wrong</p>
        <p className="text-slate-500 text-sm">{error}</p>
      </div>
    );
  }

  if (markets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <SearchX className="text-slate-400 dark:text-slate-600 mb-4" size={40} />
        <p className="text-slate-700 dark:text-slate-300 font-medium mb-1">No markets found</p>
        <p className="text-slate-500 text-sm">Try a different search term.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {markets.map((market) => (
          <MarketCard
            key={market.id}
            market={market}
            prediction={predictions[market.id]}
            aiLoading={aiLoadingMarketId === market.id}
            onSelectOutcome={onSelectOutcome}
            onRequestPrediction={onRequestPrediction}
          />
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center mt-8">
          <button
            onClick={onLoadMore}
            disabled={loadingMore}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 transition-colors disabled:opacity-60"
          >
            {loadingMore && <Loader2 className="animate-spin" size={16} />}
            {loadingMore ? "Loading..." : "Load more markets"}
          </button>
        </div>
      )}
    </>
  );
}
