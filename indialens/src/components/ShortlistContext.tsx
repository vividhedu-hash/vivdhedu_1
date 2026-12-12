"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type ShortlistItemKind = "course" | "program" | "university";

export interface ShortlistItem {
  id: string;
  kind: ShortlistItemKind;
  title: string;
  subtitle: string;
  href: string;
  feeLabel?: string | null;
  durationLabel?: string | null;
  modeLabel?: string | null;
}

interface ShortlistContextValue {
  saved: ShortlistItem[];
  compareIds: string[];
  isSaved: (id: string) => boolean;
  isCompared: (id: string) => boolean;
  toggleSaved: (item: ShortlistItem) => void;
  toggleCompare: (item: ShortlistItem) => { ok: boolean; reason?: string };
  clearCompare: () => void;
  removeSaved: (id: string) => void;
}

const SAVED_STORAGE_KEY = "vividhedu_saved_shortlist_v1";
const COMPARE_STORAGE_KEY = "vividhedu_compare_ids_v1";
const MAX_COMPARE = 4;

const ShortlistContext = createContext<ShortlistContextValue>({
  saved: [],
  compareIds: [],
  isSaved: () => false,
  isCompared: () => false,
  toggleSaved: () => {},
  toggleCompare: () => ({ ok: true }),
  clearCompare: () => {},
  removeSaved: () => {},
});

export function ShortlistProvider({ children }: { children: React.ReactNode }) {
  const [saved, setSaved] = useState<ShortlistItem[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const rawSaved = window.localStorage.getItem(SAVED_STORAGE_KEY);
      if (rawSaved) {
        const parsed = JSON.parse(rawSaved);
        if (Array.isArray(parsed)) setSaved(parsed);
      }
      const rawCompare = window.localStorage.getItem(COMPARE_STORAGE_KEY);
      if (rawCompare) {
        const parsed = JSON.parse(rawCompare);
        if (Array.isArray(parsed)) setCompareIds(parsed.slice(0, MAX_COMPARE));
      }
    } catch {
      /* ignore corrupted local storage */
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(saved));
    } catch {
      /* ignore quota errors */
    }
  }, [saved, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(compareIds));
    } catch {
      /* ignore quota errors */
    }
  }, [compareIds, hydrated]);

  const isSaved = useCallback(
    (id: string) => saved.some((item) => item.id === id),
    [saved],
  );

  const isCompared = useCallback(
    (id: string) => compareIds.includes(id),
    [compareIds],
  );

  const toggleSaved = useCallback((item: ShortlistItem) => {
    setSaved((prev) => {
      if (prev.some((x) => x.id === item.id)) {
        return prev.filter((x) => x.id !== item.id);
      }
      return [item, ...prev];
    });
  }, []);

  const removeSaved = useCallback((id: string) => {
    setSaved((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const toggleCompare = useCallback(
    (item: ShortlistItem): { ok: boolean; reason?: string } => {
      let status: { ok: boolean; reason?: string } = { ok: true };
      setCompareIds((prev) => {
        if (prev.includes(item.id)) {
          return prev.filter((id) => id !== item.id);
        }
        if (prev.length >= MAX_COMPARE) {
          status = {
            ok: false,
            reason: `You can compare up to ${MAX_COMPARE} programmes at once.`,
          };
          return prev;
        }
        return [...prev, item.id];
      });
      setSaved((prev) => (prev.some((x) => x.id === item.id) ? prev : prev));
      return status;
    },
    [],
  );

  const clearCompare = useCallback(() => {
    setCompareIds([]);
  }, []);

  return (
    <ShortlistContext.Provider
      value={{
        saved,
        compareIds,
        isSaved,
        isCompared,
        toggleSaved,
        toggleCompare,
        clearCompare,
        removeSaved,
      }}
    >
      {children}
    </ShortlistContext.Provider>
  );
}

export function useShortlist() {
  return useContext(ShortlistContext);
}
