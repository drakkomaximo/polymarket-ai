"use client";

import { useState } from "react";
import type { Market, MarketOutcome } from "@/src/domain/entities";
import { useMarkets } from "@/src/presentation/hooks/use-markets";
import { useWallet } from "@/src/presentation/hooks/use-wallet";
import { useAiPrediction } from "@/src/presentation/hooks/use-ai-prediction";
import { useToasts } from "@/src/presentation/hooks/use-toasts";
import { SearchBar } from "@/src/presentation/components/search-bar";
import { WalletBadge } from "@/src/presentation/components/wallet-badge";
import { MarketGrid } from "@/src/presentation/components/market-grid";
import { BetModal } from "@/src/presentation/components/bet-modal";
import { PositionsPanel } from "@/src/presentation/components/positions-panel";
import { Toasts } from "@/src/presentation/components/toasts";
import { Tabs, type TabId } from "@/src/presentation/components/tabs";
import { ThemeToggle } from "@/src/presentation/components/theme-toggle";
import { BackToTop } from "@/src/presentation/components/back-to-top";
import { useTheme } from "@/src/presentation/hooks/use-theme";
import { formatUsd } from "@/src/presentation/lib/format";

interface BetSelection {
  market: Market;
  outcome: MarketOutcome;
}

export default function PolymarketDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [betSelection, setBetSelection] = useState<BetSelection | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("markets");
  const { theme, toggleTheme } = useTheme();

  const { markets, loading, loadingMore, hasMore, error, loadMore } = useMarkets(searchQuery);
  const { balance, bets, hydrated, submitBet } = useWallet();
  const { predictions, loadingMarketId, requestPrediction } = useAiPrediction();
  const { toasts, showToast, dismissToast } = useToasts();

  const handleConfirmBet = (amount: number) => {
    if (!betSelection) return;
    const result = submitBet(betSelection.market, betSelection.outcome, amount);
    if (result.ok) {
      showToast(
        "success",
        `Bet placed: ${formatUsd(amount)} on "${betSelection.outcome.label}" — potential payout ${formatUsd(result.bet.potentialPayout)}.`
      );
      setBetSelection(null);
    } else {
      showToast("error", result.error);
    }
  };

  const handleRequestPrediction = async (market: Market) => {
    await requestPrediction(market);
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-50 p-6 font-sans transition-colors">
      <header className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 dark:from-blue-400 dark:to-purple-500 bg-clip-text text-transparent">
            Polymarket AI
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Predict with Intelligence.</p>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <WalletBadge balance={balance} hydrated={hydrated} />
        </div>
      </header>

      <main className="max-w-6xl mx-auto">
        <Tabs active={activeTab} betsCount={bets.length} onChange={setActiveTab} />

        {activeTab === "markets" ? (
          <>
            <SearchBar value={searchQuery} onChange={setSearchQuery} />

            <MarketGrid
              markets={markets}
              loading={loading}
              loadingMore={loadingMore}
              hasMore={hasMore}
              onLoadMore={loadMore}
              error={error}
              predictions={predictions}
              aiLoadingMarketId={loadingMarketId}
              onSelectOutcome={(market, outcome) => setBetSelection({ market, outcome })}
              onRequestPrediction={handleRequestPrediction}
            />
          </>
        ) : (
          <PositionsPanel bets={bets} />
        )}
      </main>

      <BackToTop />

      {betSelection && (
        <BetModal
          market={betSelection.market}
          outcome={betSelection.outcome}
          balance={balance}
          onConfirm={handleConfirmBet}
          onClose={() => setBetSelection(null)}
        />
      )}

      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}