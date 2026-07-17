"use client";

import { Wallet } from "lucide-react";
import { formatUsd } from "@/src/presentation/lib/format";

interface WalletBadgeProps {
  balance: number;
  hydrated: boolean;
}

export function WalletBadge({ balance, hydrated }: WalletBadgeProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl flex items-center gap-4 shadow-xl">
      <div className="bg-blue-500/10 p-2 rounded-full">
        <Wallet className="text-blue-600 dark:text-blue-400" size={24} />
      </div>
      <div>
        <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Test Balance</p>
        <p className="text-xl font-mono font-bold text-green-600 dark:text-green-400">
          {hydrated ? `${formatUsd(balance)} USDC` : "—"}
        </p>
      </div>
    </div>
  );
}
