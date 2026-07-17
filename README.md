# Polymarket AI Widget

A single-page **Polymarket widget** that lets users browse live prediction markets, search them in real time, place simulated bets with a test wallet, and get **AI-assisted predictions** to help choose a market outcome.

Built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS** and a **Clean Architecture** (ports & adapters) codebase.

## Features

### Market discovery
- **Live data** from the official [Polymarket Gamma API](https://gamma-api.polymarket.com) — no mocked markets.
- **Trending view**: active markets sorted by 24h trading volume.
- **Real-time search** with a 400ms debounce (e.g. "Bitcoin", "Elections", "Oscars") backed by Gamma's `public-search` endpoint.
- **Pagination**: a "Load more markets" button fetches the next page (offset-based) and deduplicates results.
- Each market card shows its category, 24h volume, image, question and per-outcome prices in cents (implied probability).

### Betting (simulated)
- Every user starts with a **$1,000 USDC test wallet** (persisted in `localStorage`).
- Clicking an outcome opens a **bet modal** with:
  - Variable amount input + quick-amount presets ($10 / $25 / $50 / $100).
  - Live calculation of **shares** (`amount / price`), **potential payout** (each share pays $1 if the outcome resolves true) and **potential profit**.
  - Balance validation with inline errors.
- Confirmed bets appear in the **My Bets** tab with full details, and the wallet balance updates instantly. Everything survives a page refresh.

### AI-assisted predictions (bonus)
- **"Ask AI for Prediction"** on each market calls **Groq** (`llama-3.1-8b-instant`) with structured JSON output: `{ outcome, confidence, reasoning }`.
- The prompt instructs the model to reason independently instead of echoing the market favorite, looking for undervalued outcomes.
- The recommended outcome is **highlighted on the card** with a sparkle badge, plus a confidence percentage and a short reasoning.
- **Automatic fallback**: if no `GROQ_API_KEY` is configured (or the API fails), an implied-odds analyzer recommends the outcome with the highest market probability.
- A status dot shows the prediction source: **green** = real cloud AI (Groq), **amber** = implied-odds fallback. Predictions can be regenerated on demand.

### UX
- **Dark / light mode** toggle, persisted and applied before hydration (no flash).
- **Tabs** (Markets / My Bets) to keep the single page uncluttered.
- Toast notifications, loading/empty/error states, floating **back-to-top** button with smooth scroll, responsive layout.

### Resilience
- Gamma API calls use **retry with progressive backoff** (up to 3 attempts, 8s timeout) against transient network failures, and 60s response caching.
- API routes return proper status codes; the UI surfaces failures gracefully without losing loaded data.

## Architecture

The project follows **Clean Architecture / Hexagonal (Ports & Adapters)**. Dependencies point inward; the domain knows nothing about Next.js, Groq or Polymarket.

```
src/
├─ domain/          # Entities (Market, Bet, Prediction, Wallet) + ports (interfaces)
├─ application/     # Use cases: search-markets, get-prediction, place-bet
├─ infrastructure/  # Adapters: Gamma repository, Groq service, implied-odds fallback, DI container
└─ presentation/    # React hooks + UI components
app/
├─ page.tsx         # Thin composition root for the UI
└─ api/             # Thin route controllers → use cases
```

Swapping the AI provider or the market data source only requires a new adapter implementing the corresponding port — no changes to business logic or UI.

## Getting started

### Prerequisites
- [Bun](https://bun.sh) (or Node.js 20+)
- A free [Groq API key](https://console.groq.com) (optional — the widget works without it using the fallback analyzer)

### Setup

```bash
bun install
```

Create `.env.local` in the project root:

```bash
GROQ_API_KEY=your_groq_api_key
```

### Run

```bash
bun run dev        # development server → http://localhost:3000
bun run typecheck  # TypeScript check
bun run build      # production build
```

## API routes

| Route | Method | Description |
|---|---|---|
| `/api/markets?query=&offset=` | GET | Trending markets (empty query) or search results, paginated |
| `/api/ai-predict` | POST | Returns `{ outcome, confidence, reasoning, source }` for a market payload |

## How the betting math works

Prediction market prices are implied probabilities: an outcome priced at `72¢` means the market assigns it a 72% chance. Betting `$10` on it buys `10 / 0.72 = 13.88` shares; each share pays `$1` if the outcome resolves true, for a `$13.88` payout (`+$3.88` profit). Cheap underdog outcomes pay out proportionally more. Bets in this widget are simulated — no real funds or on-chain transactions are involved.

## Deployment

Deploys out of the box on [Vercel](https://vercel.com/new): import the repository, set the `GROQ_API_KEY` (and optionally `NEXT_PUBLIC_SITE_URL` for OpenGraph metadata) environment variables, and deploy.
