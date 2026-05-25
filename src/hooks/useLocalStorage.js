import { useState, useCallback } from "react";

/**
 * CONCEPT 1: useLocalStorage — a reusable custom hook
 *
 * Behaves exactly like useState(), but automatically persists
 * the value to localStorage so it survives page refreshes.
 *
 * Patterns demonstrated:
 * - Lazy initialization: the function in useState() only runs
 *   once on mount, not on every render
 * - useCallback: memoizes the setter so its reference stays stable
 *   across renders — safe to put in dependency arrays
 */
export function useLocalStorage(key, initialValue) {
  // Lazy initializer — reads from storage only on first render
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  // Memoized setter — always syncs to localStorage on update
  const set = useCallback(
    (updater) => {
      setValue((prev) => {
        // Supports both set(newValue) and set(prev => newValue)
        const next = typeof updater === "function" ? updater(prev) : updater;
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    [key]
  );

  return [value, set];
}
