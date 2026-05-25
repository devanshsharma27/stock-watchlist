import { useState } from "react";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useWatchlist } from "./hooks/useWatchlist";
import { WatchlistRow } from "./components/WatchlistRow";
import { DetailPanel } from "./components/DetailPanel";

/**
 * App — root component
 *
 * Demonstrates "lifting state up":
 * `selected` lives here so both the sidebar (which highlights
 * the active row) and DetailPanel (which shows the chart) can
 * both read the same value.
 *
 * Rule of thumb: put state in the lowest common ancestor
 * of the components that need it.
 */
export default function App() {
  const { list, add, remove } = useWatchlist();

  // Shared state — owned here, passed down as props
  const [selected, setSelected] = useState("AAPL");
  const [search, setSearch] = useState("");

  // API key persisted to localStorage (empty = demo mode)
  const [apiKey, setApiKey] = useLocalStorage("sw_apikey", "");

  const handleAdd = () => {
    if (!search.trim()) return;
    const sym = search.toUpperCase().trim();
    add(sym);
    setSelected(sym); // immediately show the added stock
    setSearch("");
  };

  return (
    <div className="app">

      {/* ── SIDEBAR ─────────────────────────────────────── */}
      <aside className="sidebar">

        <div className="sidebar-head">
          <div className="logo">
            stock<span>watch</span>
          </div>
        </div>

        {/* API key input */}
        <div className="api-banner">
          <span className="api-status">
            {apiKey ? "🟡 Finnhub live" : "🔵 Demo mode"}
          </span>
          <input
            className="api-input"
            placeholder="Paste Finnhub key…"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
        </div>

        {/* Search + Add */}
        <div className="search-bar">
          <input
            className="search-input"
            placeholder="Add ticker… (e.g. TSLA)"
            value={search}
            onChange={(e) => setSearch(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <button className="btn-add" onClick={handleAdd}>
            + Add
          </button>
        </div>

        {/* Watchlist rows */}
        <div className="watchlist">
          {list.length === 0 && (
            <div className="watchlist-empty">
              Add a ticker above to start tracking
            </div>
          )}
          {list.map((sym) => (
            <WatchlistRow
              key={sym}
              symbol={sym}
              selected={selected === sym}
              onSelect={setSelected}
              onRemove={remove}
              apiKey={apiKey}
            />
          ))}
        </div>

      </aside>

      {/* ── DETAIL PANEL ─────────────────────────────────── */}
      <main className="main">
        <DetailPanel symbol={selected} apiKey={apiKey} />
      </main>

    </div>
  );
}
