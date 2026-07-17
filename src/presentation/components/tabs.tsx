"use client";

import { LayoutGrid, Receipt } from "lucide-react";

export type TabId = "markets" | "bets";

interface TabsProps {
  active: TabId;
  betsCount: number;
  onChange: (tab: TabId) => void;
}

export function Tabs({ active, betsCount, onChange }: TabsProps) {
  const baseClass =
    "flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-colors";
  const activeClass = "bg-blue-600 text-white shadow-lg";
  const inactiveClass =
    "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100";

  return (
    <div className="inline-flex gap-1 p-1 mb-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
      <button
        onClick={() => onChange("markets")}
        className={`${baseClass} ${active === "markets" ? activeClass : inactiveClass}`}
      >
        <LayoutGrid size={16} />
        Markets
      </button>
      <button
        onClick={() => onChange("bets")}
        className={`${baseClass} ${active === "bets" ? activeClass : inactiveClass}`}
      >
        <Receipt size={16} />
        My Bets
        {betsCount > 0 && (
          <span
            className={`text-xs font-mono px-1.5 py-0.5 rounded-full ${
              active === "bets"
                ? "bg-white/20"
                : "bg-slate-200 dark:bg-slate-800"
            }`}
          >
            {betsCount}
          </span>
        )}
      </button>
    </div>
  );
}
