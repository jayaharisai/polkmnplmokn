"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

/** bookmarks kept in the visitor's own browser, shared by the Ideas list and every idea page */
const KEY = "ideas:saved:v1";
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
};
const read = () => localStorage.getItem(KEY) ?? "[]";

export function useSaved() {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const saved = useMemo<Set<string>>(() => {
    try {
      return new Set<string>(JSON.parse(raw));
    } catch {
      return new Set();
    }
  }, [raw]);
  const toggle = useCallback(
    (id: string) => {
      const s = new Set(saved);
      if (s.has(id)) s.delete(id);
      else s.add(id);
      localStorage.setItem(KEY, JSON.stringify([...s]));
      listeners.forEach((l) => l());
    },
    [saved],
  );
  return { saved, toggle };
}
