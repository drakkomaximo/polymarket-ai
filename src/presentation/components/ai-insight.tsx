"use client";

import { Brain, Loader2, RefreshCw } from "lucide-react";
import type { Prediction } from "@/src/domain/entities";

interface AiInsightProps {
  prediction: Prediction | undefined;
  loading: boolean;
  onRequest: () => void;
}

export function AiInsight({ prediction, loading, onRequest }: AiInsightProps) {
  if (!prediction) {
    return (
      <button
        onClick={onRequest}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 py-2 text-sm font-medium text-purple-600 dark:text-purple-400 hover:text-purple-500 dark:hover:text-purple-300 transition-colors disabled:opacity-60"
      >
        {loading ? <Loader2 className="animate-spin" size={16} /> : <Brain size={16} />}
        Ask AI for Prediction
      </button>
    );
  }

  const isRealAI = prediction.source === "ai";

  return (
    <div className="bg-purple-500/5 border border-purple-500/20 rounded-xl p-4 animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex items-center gap-2 mb-2">
        <Brain className="text-purple-500 dark:text-purple-400" size={16} />
        <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">AI Insight</span>
        <span
          className={`h-2 w-2 rounded-full transition-all duration-300 ${
            isRealAI
              ? "bg-emerald-500 shadow-[0_0_8px_#10b981]"
              : "bg-amber-500 shadow-[0_0_8px_#f59e0b]"
          }`}
          title={isRealAI ? "Real Cloud AI (Groq)" : "Implied odds analysis"}
        />
        <span className="ml-auto flex items-center gap-2">
          <span className="text-xs font-mono text-purple-600 dark:text-purple-300">{prediction.confidence}%</span>
          <button
            onClick={onRequest}
            disabled={loading}
            className="text-slate-500 hover:text-purple-500 dark:hover:text-purple-300 transition-colors disabled:opacity-60"
            title="Regenerate prediction"
          >
            {loading ? <Loader2 className="animate-spin" size={14} /> : <RefreshCw size={14} />}
          </button>
        </span>
      </div>
      <p className="text-sm text-slate-700 dark:text-slate-300">
        <span className="font-semibold text-purple-600 dark:text-purple-300">Pick: {prediction.outcome}.</span>{" "}
        <span className="italic">{prediction.reasoning}</span>
      </p>
    </div>
  );
}
