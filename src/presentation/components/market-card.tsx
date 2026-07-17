"use client";

import { TrendingUp, Sparkles } from "lucide-react";
import type { Market, MarketOutcome, Prediction } from "@/src/domain/entities";
import { formatCents, formatCompactUsd } from "@/src/presentation/lib/format";
import { AiInsight } from "./ai-insight";

interface MarketCardProps {
  market: Market;
  prediction: Prediction | undefined;
  aiLoading: boolean;
  onSelectOutcome: (market: Market, outcome: MarketOutcome) => void;
  onRequestPrediction: (market: Market) => void;
}

export function MarketCard({
  market,
  prediction,
  aiLoading,
  onSelectOutcome,
  onRequestPrediction,
}: MarketCardProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start mb-4">
          <span className="text-xs font-bold px-2 py-1 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded uppercase tracking-tighter">
            {market.category || "General"}
          </span>
          <span className="flex items-center gap-1 text-xs text-slate-500 font-mono">
            <TrendingUp size={14} />
            {formatCompactUsd(market.volume)} vol
          </span>
        </div>

        <div className="flex items-start gap-3 mb-6">
          {market.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={market.image}
              alt=""
              className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-800 shrink-0"
            />
          )}
          <h3 className="text-xl font-semibold leading-tight">{market.question}</h3>
        </div>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {market.outcomes.map((outcome) => {
            const isRecommended = prediction?.outcome === outcome.label;
            return (
              <button
                key={outcome.label}
                onClick={() => onSelectOutcome(market, outcome)}
                className={`p-3 rounded-xl flex justify-between items-center transition-all group border ${
                  isRecommended
                    ? "bg-purple-500/10 border-purple-500/40 hover:bg-purple-500/20"
                    : "bg-slate-100 dark:bg-slate-800 border-transparent hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                <span className="text-slate-700 dark:text-slate-300 font-medium flex items-center gap-1.5">
                  {isRecommended && <Sparkles size={14} className="text-purple-500 dark:text-purple-400" />}
                  {outcome.label}
                </span>
                <span className="font-mono text-blue-600 dark:text-blue-400 group-hover:text-blue-500 dark:group-hover:text-blue-300">
                  {formatCents(outcome.price)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <AiInsight
            prediction={prediction}
            loading={aiLoading}
            onRequest={() => onRequestPrediction(market)}
          />
        </div>
      </div>
    </div>
  );
}
