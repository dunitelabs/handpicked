"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";

/**
 * Cookie/consent state.
 *
 * Nothing non-essential runs until a choice is made: analytics and advertising
 * are both denied by default and only enabled when the visitor opts in. The
 * stored record itself is strictly necessary (it remembers the choice), so it
 * lives in `localStorage` and no cookies are set by this site's own code.
 *
 * The stored choice is an external store, read with `useSyncExternalStore` so
 * the server and the first client render agree (both see "not ready") and the
 * real value appears right after hydration — no flash, no mismatch.
 */

export type ConsentCategories = {
  analytics: boolean;
  advertising: boolean;
};

type StoredConsent = ConsentCategories & { version: number };

type ConsentSnapshot =
  { status: "server"; consent: null } | { status: "ready"; consent: StoredConsent | null };

type ConsentContextValue = {
  /** False until the stored choice has been read on the client. */
  ready: boolean;
  /** The visitor's choice, or null if they have not decided yet. */
  consent: StoredConsent | null;
  acceptAll: () => void;
  rejectNonEssential: () => void;
  save: (categories: ConsentCategories) => void;
  openPreferences: () => void;
  closePreferences: () => void;
  preferencesOpen: boolean;
};

const STORAGE_KEY = "handpicked.consent";
const CONSENT_VERSION = 1;

const SERVER_SNAPSHOT: ConsentSnapshot = { status: "server", consent: null };

let cachedRaw: string | null | undefined;
let cachedSnapshot: ConsentSnapshot = SERVER_SNAPSHOT;

const listeners = new Set<() => void>();

function parse(raw: string | null): StoredConsent | null {
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<StoredConsent>;
    if (parsed.version !== CONSENT_VERSION) {
      return null;
    }
    return {
      analytics: Boolean(parsed.analytics),
      advertising: Boolean(parsed.advertising),
      version: CONSENT_VERSION,
    };
  } catch {
    return null;
  }
}

function getSnapshot(): ConsentSnapshot {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (raw === cachedRaw) {
    return cachedSnapshot;
  }
  cachedRaw = raw;
  cachedSnapshot = { status: "ready", consent: parse(raw) };
  return cachedSnapshot;
}

function getServerSnapshot(): ConsentSnapshot {
  return SERVER_SNAPSHOT;
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

function writeConsent(categories: ConsentCategories) {
  const next: StoredConsent = { ...categories, version: CONSENT_VERSION };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private mode or blocked storage: the choice still applies this session.
  }
  emit();
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

export function ConsentProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  const persist = useCallback((categories: ConsentCategories) => {
    writeConsent(categories);
    setPreferencesOpen(false);
  }, []);

  const value = useMemo<ConsentContextValue>(
    () => ({
      ready: snapshot.status === "ready",
      consent: snapshot.consent,
      acceptAll: () => persist({ analytics: true, advertising: true }),
      rejectNonEssential: () => persist({ analytics: false, advertising: false }),
      save: persist,
      openPreferences: () => setPreferencesOpen(true),
      closePreferences: () => setPreferencesOpen(false),
      preferencesOpen,
    }),
    [snapshot, persist, preferencesOpen],
  );

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
}

export function useConsent() {
  const context = useContext(ConsentContext);
  if (!context) {
    throw new Error("useConsent must be used inside a ConsentProvider");
  }
  return context;
}
