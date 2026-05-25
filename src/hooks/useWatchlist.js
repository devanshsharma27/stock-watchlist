import { useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";

/**
 * CONCEPT 2: Domain-specific hook built on top of useLocalStorage
 *
 * Components never touch localStorage directly — they only call
 * add(), remove(), or read list. This is the encapsulation pattern.
 *
 * Building hooks on top of hooks is how real apps are structured.
 * Each layer has one responsibility:
 *   useLocalStorage → generic persistence
 *   useWatchlist    → watchlist business logic
 */
export function useWatchlist() {
  const [list, setList] = useLocalStorage("sw_watchlist", [
    "AAPL",
    "GOOGL",
    "MSFT",
    "NVDA",
  ]);

  const add = useCallback(
    (symbol) => {
      const sym = symbol.toUpperCase().trim();
      if (!sym) return;
      // Only add if not already in the list
      setList((prev) => (prev.includes(sym) ? prev : [...prev, sym]));
    },
    [setList]
  );

  const remove = useCallback(
    (symbol) => setList((prev) => prev.filter((s) => s !== symbol)),
    [setList]
  );

  return { list, add, remove };
}
