import { useState, useEffect } from "react";
import { generateHistory } from "../utils/mockData";

/**
 * CONCEPT 4: useEffect that resets state when a dependency changes
 *
 * When the user clicks a different stock, we want to immediately
 * clear the old chart data and show a loading state — not keep
 * stale data visible while the new data loads.
 *
 * The key insight: setState INSIDE useEffect (before the async call)
 * runs synchronously as the effect fires, giving you an instant reset.
 *
 * Also demonstrates: three dependencies [symbol, days, apiKey]
 * Re-fetches whenever any of them changes.
 */
export function useHistory(symbol, days, apiKey) {
  const [state, setState] = useState({ data: [], loading: true });

  useEffect(() => {
    if (!symbol) return;

    // Reset immediately — no stale chart from previous symbol
    setState({ data: [], loading: true });

    let cancelled = false;

    const fetchHistory = async () => {
      try {
        let data;

        if (!apiKey) {
          // ── Demo mode ──────────────────────────────────────────
          await new Promise((r) => setTimeout(r, 450));
          data = generateHistory(symbol, days);
        } else {
          // ── Real mode: Finnhub candles ─────────────────────────
          const to = Math.floor(Date.now() / 1000);
          const from = to - days * 86_400;
          const res = await fetch(
            `https://finnhub.io/api/v1/stock/candle?symbol=${symbol}&resolution=D&from=${from}&to=${to}&token=${apiKey}`
          );
          const j = await res.json();
          if (j.s !== "ok") throw new Error("No historical data");

          // j.t = array of timestamps, j.c = array of closing prices
          data = j.t.map((ts, i) => ({
            date: new Date(ts * 1000).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            }),
            price: +j.c[i].toFixed(2),
          }));
        }

        if (!cancelled) setState({ data, loading: false });
      } catch {
        if (!cancelled) setState({ data: [], loading: false });
      }
    };

    fetchHistory();

    // No interval here — history only refreshes when symbol/days changes
    return () => {
      cancelled = true;
    };
  }, [symbol, days, apiKey]); // re-run when any of these change

  return state;
}
