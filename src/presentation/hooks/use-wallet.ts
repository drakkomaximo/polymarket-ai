"use client";

import { useCallback, useEffect, useState } from "react";
import type { Bet, Market, MarketOutcome, Wallet } from "@/src/domain/entities";
import { placeBet, type PlaceBetResult } from "@/src/application/place-bet";

const STORAGE_KEY = "polymarket-widget:wallet";
const INITIAL_BALANCE = 1000;

const defaultWallet: Wallet = { balance: INITIAL_BALANCE, bets: [] };

function loadWallet(): Wallet {
  if (typeof window === "undefined") return defaultWallet;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultWallet;
    const parsed = JSON.parse(raw) as Wallet;
    if (typeof parsed.balance !== "number" || !Array.isArray(parsed.bets)) {
      return defaultWallet;
    }
    return parsed;
  } catch {
    return defaultWallet;
  }
}

interface UseWalletResult {
  balance: number;
  bets: Bet[];
  hydrated: boolean;
  submitBet: (market: Market, outcome: MarketOutcome, amount: number) => PlaceBetResult;
  resetWallet: () => void;
}

export function useWallet(): UseWalletResult {
  const [wallet, setWallet] = useState<Wallet>(defaultWallet);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setWallet(loadWallet());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(wallet));
  }, [wallet, hydrated]);

  const submitBet = useCallback(
    (market: Market, outcome: MarketOutcome, amount: number): PlaceBetResult => {
      const result = placeBet({ balance: wallet.balance, market, outcome, amount });
      if (result.ok) {
        setWallet((prev) => ({
          balance: result.newBalance,
          bets: [result.bet, ...prev.bets],
        }));
      }
      return result;
    },
    [wallet.balance]
  );

  const resetWallet = useCallback(() => {
    setWallet(defaultWallet);
  }, []);

  return { balance: wallet.balance, bets: wallet.bets, hydrated, submitBet, resetWallet };
}
