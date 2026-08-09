"use client";

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AppData, Assumptions, BalanceActual, PnlActual } from "./types";
import { defaultAssumptions, emptyData } from "./defaults";

const STORAGE_KEY = "christias-finance-v1";

interface Store {
  data: AppData;
  ready: boolean;
  updateAssumptions: (patch: Partial<Assumptions>) => void;
  addPnl: (p: Omit<PnlActual, "id" | "addedAt">) => void;
  removePnl: (id: string) => void;
  addBalance: (b: Omit<BalanceActual, "id" | "addedAt">) => void;
  removeBalance: (id: string) => void;
  toggleCheck: (key: string) => void;
  exportJson: () => void;
  importJson: (file: File) => Promise<void>;
  resetAll: () => void;
}

const StoreContext = createContext<Store | null>(null);

// Merge stored assumptions over defaults so new fields added in later versions
// never break an existing browser save.
function hydrate(raw: string | null): AppData {
  if (!raw) return emptyData;
  try {
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      version: 1,
      assumptions: { ...defaultAssumptions, ...(parsed.assumptions || {}) },
      pnl: parsed.pnl || [],
      balances: parsed.balances || [],
      checks: parsed.checks || {}
    };
  } catch {
    return emptyData;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(emptyData);
  const [ready, setReady] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setData(hydrate(localStorage.getItem(STORAGE_KEY)));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }, 400);
  }, [data, ready]);

  const api = useMemo<Store>(
    () => ({
      data,
      ready,
      updateAssumptions: (patch) =>
        setData((d) => ({ ...d, assumptions: { ...d.assumptions, ...patch } })),
      addPnl: (p) =>
        setData((d) => ({
          ...d,
          pnl: [
            ...d.pnl.filter((x) => x.month !== p.month),
            { ...p, id: crypto.randomUUID(), addedAt: new Date().toISOString() }
          ]
        })),
      removePnl: (id) => setData((d) => ({ ...d, pnl: d.pnl.filter((x) => x.id !== id) })),
      addBalance: (b) =>
        setData((d) => ({
          ...d,
          balances: [
            ...d.balances.filter((x) => x.month !== b.month),
            { ...b, id: crypto.randomUUID(), addedAt: new Date().toISOString() }
          ]
        })),
      removeBalance: (id) =>
        setData((d) => ({ ...d, balances: d.balances.filter((x) => x.id !== id) })),
      toggleCheck: (key) =>
        setData((d) => ({ ...d, checks: { ...d.checks, [key]: !d.checks[key] } })),
      exportJson: () => {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `christias-finance-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
      },
      importJson: async (file: File) => {
        const text = await file.text();
        setData(hydrate(text));
      },
      resetAll: () => {
        localStorage.removeItem(STORAGE_KEY);
        setData(emptyData);
      }
    }),
    [data, ready]
  );

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
