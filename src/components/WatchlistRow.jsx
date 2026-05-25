import { useQuote } from "../hooks/useQuote";

/**
 * WatchlistRow
 *
 * Each row independently fetches and polls its own live quote.
 * This demonstrates that hooks are per-component instance —
 * 5 rows = 5 separate useEffect calls = 5 separate intervals.
 *
 * In a production app you'd use React Query or SWR to deduplicate
 * these requests (same symbol in WatchlistRow + DetailPanel would
 * share one fetch). For learning, this is fine.
 *
 * Props:
 *   symbol   — ticker string e.g. "AAPL"
 *   selected — boolean, is this the active stock
 *   onSelect — callback when user clicks the row
 *   onRemove — callback when user clicks ×
 *   apiKey   — Finnhub key (empty string = demo mode)
 */
export function WatchlistRow({ symbol, selected, onSelect, onRemove, apiKey }) {
  const { data, loading, error } = useQuote(symbol, apiKey);
  const isUp = data ? data.changePct >= 0 : true;

  return (
    <div
      className={`wl-row ${selected ? "active" : ""}`}
      onClick={() => onSelect(symbol)}
    >
      <div className="wl-ticker">{symbol}</div>

      {loading && <span className="wl-loading">···</span>}

      {!loading && error && <span className="wl-error">ERR</span>}

      {!loading && data && (
        <>
          <div className="wl-price">${data.price.toFixed(2)}</div>
          <div className={`wl-change ${isUp ? "up" : "dn"}`}>
            {isUp ? "+" : ""}
            {data.changePct?.toFixed(2)}%
          </div>
        </>
      )}

      <button
        className="wl-del"
        title="Remove from watchlist"
        onClick={(e) => {
          e.stopPropagation(); // don't trigger onSelect
          onRemove(symbol);
        }}
      >
        ×
      </button>
    </div>
  );
}
