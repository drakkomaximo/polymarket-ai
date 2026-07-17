"use client";

import { Receipt } from "lucide-react";
import type { Bet } from "@/src/domain/entities";
import { formatCents, formatUsd } from "@/src/presentation/lib/format";

interface PositionsPanelProps {
  bets: Bet[];
}

export function PositionsPanel({ bets }: PositionsPanelProps) {
  if (bets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Receipt className="text-slate-400 dark:text-slate-600 mb-4" size={40} />
        <p className="text-slate-700 dark:text-slate-300 font-medium mb-1">No bets yet</p>
        <p className="text-slate-500 text-sm">
          Go to the Markets tab, pick an outcome and place your first bet.
        </p>
      </div>
    );
  }

  return (
    <section className="mb-10">
      <div className="flex items-center gap-2 mb-4">
        <Receipt className="text-blue-600 dark:text-blue-400" size={18} />
        <h2 className="text-lg font-semibold">My Bets</h2>
        <span className="text-xs font-mono text-slate-500">({bets.length})</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {bets.map((bet) => (
          <div
            key={bet.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-sm"
          >
            <p className="font-medium text-slate-800 dark:text-slate-200 mb-2 line-clamp-2">{bet.question}</p>
            <div className="flex justify-between text-slate-500 dark:text-slate-400 mb-1">
              <span>
                {bet.outcome} @ {formatCents(bet.price)}
              </span>
              <span className="font-mono">{formatUsd(bet.amount)}</span>
            </div>
            <div className="flex justify-between text-slate-500 text-xs">
              <span>{bet.shares.toFixed(2)} shares</span>
              <span className="font-mono text-green-600 dark:text-green-400">
                pays {formatUsd(bet.potentialPayout)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
