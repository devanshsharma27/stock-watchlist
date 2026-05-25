import { useState, useEffect } from "react";
import { generateQuote } from "../utils/mockData";

/**
 * CONCEPT 3: useEffect with async fetch + interval cleanup
 *
 * This is the most important hook in the project. It teaches:
 *
 * 1. How to run async code inside useEffect (you can't make
 *    the effect itself async — create an inner async function)
 *
 * 2. The `cancelled` flag — if the component unmounts while a
 *    fetch is in-flight, we must NOT call setState. Without this
 *    you get: "Warning: Can't perform a React state update on an
 *    unmounted component"
 *
 * 3. Cleanup function — the function returned from useEffect runs
 *    when the component unmounts OR when dependencies change.
 *    Always clear intervals/timeouts/subscriptions here.
 *
 * 4. Dependency array — [symbol, apiKey] means: re-run this
 *    entire effect whenever symbol or apiKey changes.
 *    Empty [] = run once on mount. No array = run every render.
 */
export function useQuote(symbol, apiKey) {
  const [state, setState] = useState({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    // Don't run if there's no symbol
    if (!symbol) return;

    // Flag to prevent setState after this effect is cleaned up
    let cancelled = false;

    const fetchQuote = async () => {
      setState((s) => ({ ...s, loading: true, error: null }));

      try {
        let data;

        if (!apiKey) {
          // ── Demo mode ──────────────────────────────────────────
          // Simulate network delay so loading states are visible
          await new Promise((r) => setTimeout(r, 300 + Math.random() * 200));
          data = generateQuote(symbol);
        } else {
          // ── Real mode: Finnhub API ─────────────────────────────
          // Get a free key at https://finnhub.io (takes 30 seconds)
          const res = await fetch(
            `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${apiKey}`
          );
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const j = await res.json();
          if (!j.c) throw new Error("Symbol not found or market closed");
          data = {
            price: j.c,      // current price
            open: j.o,       // open
            high: j.h,       // day high
            low: j.l,        // day low
            change: j.d,     // change in $
            changePct: j.dp, // change in %
          };
        }

        // Only update state if this effect is still active
        if (!cancelled) {
          setState({ data, loading: false, error: null });
        }
      } catch (e) {
        if (!cancelled) {
          setState({ data: null, loading: false, error: e.message });
        }
      }
    };

    fetchQuote(); // run immediately on mount / symbol change

    // Poll every 30 seconds for live price updates
    const interval = setInterval(fetchQuote, 30_000);

    // CLEANUP — runs when symbol/apiKey changes or component unmounts
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [symbol, apiKey]); // re-run when these values change

  return state;
}
