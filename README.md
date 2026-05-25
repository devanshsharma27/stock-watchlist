# StockWatch — Phase 1 React Learning Project

A stock market watchlist app built to teach core React concepts.

## What this teaches

| File | Concept |
|------|---------|
| `hooks/useLocalStorage.js` | Custom hooks, lazy useState initialization, useCallback |
| `hooks/useWatchlist.js` | Building domain hooks on top of generic hooks |
| `hooks/useQuote.js` | useEffect with async fetch, interval polling, cleanup |
| `hooks/useHistory.js` | useEffect that resets state when dependencies change |
| `App.jsx` | Lifting state up — shared state in the lowest common ancestor |
| `components/WatchlistRow.jsx` | Per-component hook instances |
| `components/DetailPanel.jsx` | Local UI state vs shared state |

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Usage

- Works out of the box in **demo mode** with realistic simulated data
- For **live prices**: get a free API key from https://finnhub.io (takes 30 seconds, no credit card)
  - Paste it into the key field in the top-left corner
  - Prices refresh every 30 seconds automatically

## Project structure

```
src/
├── hooks/
│   ├── useLocalStorage.js   # CONCEPT 1: generic persistence
│   ├── useWatchlist.js      # CONCEPT 2: domain hook on top of generic hook  
│   ├── useQuote.js          # CONCEPT 3: useEffect + polling + cleanup
│   └── useHistory.js        # CONCEPT 4: useEffect that resets on dep change
├── components/
│   ├── WatchlistRow.jsx     # per-symbol live price row
│   └── DetailPanel.jsx      # chart + stats for selected stock
├── utils/
│   └── mockData.js          # seeded random data for demo mode
├── App.jsx                  # root — lifting state up
├── main.jsx                 # React entry point
└── index.css                # all styles
```

## What to build next

Once you're comfortable with this:

1. **Monthly P&L** — group transactions by month, show gain/loss per month
2. **Price alerts** — notify when a stock crosses a threshold (localStorage + polling)
3. **Portfolio tracker** — add shares + buy price, calculate current value
4. **Then Phase 2** — replace demo data with a real Node.js backend + PostgreSQL

## Adding a new stock

Type any valid ticker in the search bar and press Enter or click Add.
Examples: AAPL, TSLA, NVDA, META, NFLX, AMD, INTC, UBER

In demo mode, any ticker works. With a Finnhub key, only real tickers return data.
