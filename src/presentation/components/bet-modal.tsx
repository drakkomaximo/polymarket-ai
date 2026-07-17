"use client";

import { useState } from "react";
import { X, DollarSign } from "lucide-react";
import type { Market, MarketOutcome } from "@/src/domain/entities";
import { formatCents, formatUsd } from "@/src/presentation/lib/format";

const QUICK_AMOUNTS = [10, 25, 50, 100];

interface BetModalProps {
  market: Market;
  outcome: MarketOutcome;
  balance: number;
  onConfirm: (amount: number) => void;
  onClose: () => void;
}

export function BetModal({ market, outcome, balance, onConfirm, onClose }: BetModalProps) {
  const [amountInput, setAmountInput] = useState("10");

  const amount = Number.parseFloat(amountInput) || 0;
  const shares = outcome.price > 0 ? amount / outcome.price : 0;
  const potentialProfit = shares - amount;
  const isValid = amount > 0 && amount <= balance && outcome.price > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">
              Place a bet
            </p>
            <h3 className="text-lg font-semibold leading-tight">{market.question}</h3>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800 rounded-xl p-3 mb-4">
          <span className="font-medium text-slate-800 dark:text-slate-200">{outcome.label}</span>
          <span className="font-mono text-blue-600 dark:text-blue-400">{formatCents(outcome.price)}</span>
        </div>

        <label className="block text-xs text-slate-500 uppercase font-bold tracking-wider mb-2">
          Amount (USDC)
        </label>
        <div className="relative mb-3">
          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input
            type="number"
            min="1"
            step="1"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl py-3 pl-9 pr-4 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          />
        </div>

        <div className="flex gap-2 mb-5">
          {QUICK_AMOUNTS.map((quick) => (
            <button
              key={quick}
              onClick={() => setAmountInput(String(quick))}
              className="flex-1 py-1.5 text-sm font-mono bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              ${quick}
            </button>
          ))}
        </div>

        <div className="space-y-2 text-sm mb-6">
          <div className="flex justify-between text-slate-500 dark:text-slate-400">
            <span>Shares</span>
            <span className="font-mono">{shares.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-500 dark:text-slate-400">
            <span>Potential payout</span>
            <span className="font-mono text-green-600 dark:text-green-400">{formatUsd(shares)}</span>
          </div>
          <div className="flex justify-between text-slate-500 dark:text-slate-400">
            <span>Potential profit</span>
            <span className="font-mono text-green-600 dark:text-green-400">+{formatUsd(Math.max(0, potentialProfit))}</span>
          </div>
          <div className="flex justify-between text-slate-500 pt-2 border-t border-slate-200 dark:border-slate-800">
            <span>Available balance</span>
            <span className="font-mono">{formatUsd(balance)}</span>
          </div>
        </div>

        {amount > balance && (
          <p className="text-sm text-red-500 dark:text-red-400 mb-3">Insufficient balance in your test wallet.</p>
        )}

        <button
          onClick={() => onConfirm(amount)}
          disabled={!isValid}
          className="w-full py-3 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 transition-colors"
        >
          Confirm bet
        </button>
      </div>
    </div>
  );
}
