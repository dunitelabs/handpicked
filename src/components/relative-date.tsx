"use client";

import { useSyncExternalStore } from "react";

import { formatDate, relativeFromToday } from "@/lib/utils";

const subscribe = () => () => {};

/**
 * Renders an ISO date as a friendly relative age on the client ("yesterday").
 * The server snapshot is the deterministic absolute date, so prerendering stays
 * stable while the label still ages naturally in the browser.
 */
export function RelativeDate({ iso }: { iso: string }) {
  const label = useSyncExternalStore(
    subscribe,
    () => relativeFromToday(iso),
    () => formatDate(iso),
  );

  return <>{label}</>;
}
