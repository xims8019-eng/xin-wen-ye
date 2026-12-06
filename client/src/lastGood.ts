// Last-good persistence for the homepage first paint (2026-12-06).
//
// Root cause of the first-paint placeholder flash: react-query's cache
// lives in memory only, so every fresh open starts with zero data and
// each homepage section paints its "正在取…" placeholder until its fetch
// lands. The server already answers stale payloads fast, but the client
// still flashes the placeholder first. These helpers keep the last
// successful payload of each homepage query in localStorage, so the
// first paint renders real (if possibly old) content at once while the
// background refetch brings it up to date.
//
// Honesty rules, enforced by the shape of the stored data:
// - Stored payloads carry their own asOf / lastUpdatedAt, so the UI
//   keeps showing the OLD timestamp — stale content is never presented
//   as fresh. A section's "更新于" and the header's "上次成功更新" come
//   straight from the persisted payload.
// - Only real data is ever written back; a failed refetch leaves the
//   previous last-good in place and the UI keeps showing it instead of
//   falling back to a placeholder.
// - NEW badges compare publishedAt against xinwenye_last_seen_at, which
//   is untouched by this module, so their behaviour is unchanged.
// - Dismissed filtering uses the same persisted ["dismissed"] list, so
//   an ignored item stays hidden from the very first paint.
// - No new dependencies: plain localStorage + the react-query already
//   in the bundle. The module is written so it can be copied to the
//   Muse-hosted copy unchanged.

import { useEffect, useState } from "react";
import { useQuery, type UseQueryOptions, type UseQueryResult } from "@tanstack/react-query";

/** Storage format version, in the key and in the payload. Bump on a breaking shape change. */
const LAST_GOOD_VERSION = 1;
const LAST_GOOD_PREFIX = `xinwenye:lastgood:v${LAST_GOOD_VERSION}:`;
/** Per-key write cap (UTF-8 bytes). Homepage payloads total ~150KB; getLearning ~50KB. */
const MAX_KEY_BYTES = 1024 * 1024;

export function lastGoodKey(queryKey: string): string {
  return `${LAST_GOOD_PREFIX}${queryKey}`;
}

/** The last successful payload for a query, or undefined when none is stored / the stored data is unusable. Never throws. */
export function readLastGood<T>(queryKey: string): T | undefined {
  try {
    const raw = localStorage.getItem(lastGoodKey(queryKey));
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as { v?: unknown; data?: T };
    if (!parsed || typeof parsed !== "object" || parsed.v !== LAST_GOOD_VERSION || !("data" in parsed)) return undefined;
    return parsed.data;
  } catch {
    return undefined;
  }
}

/** Persist a successful payload. Silently skips oversized payloads and any storage failure (incl. quota) — never throws. */
export function writeLastGood<T>(queryKey: string, data: T): void {
  try {
    const payload = JSON.stringify({ v: LAST_GOOD_VERSION, data });
    const bytes = typeof TextEncoder === "function" ? new TextEncoder().encode(payload).length : payload.length;
    if (bytes > MAX_KEY_BYTES) return;
    localStorage.setItem(lastGoodKey(queryKey), payload);
  } catch {
    // Storage full / unavailable: the page still works from the live fetch.
  }
}

/**
 * useQuery whose first paint renders the last-good payload (when one is
 * stored) instead of a placeholder, and which keeps showing that payload
 * when the background refetch fails. The stored value is read once at
 * mount (stable reference); only real data is written back.
 *
 * initialData, not placeholderData: TanStack applies placeholderData
 * only while the query is pending (queryObserver.js) and drops it on
 * error, so it cannot hold the required "failed refetch keeps showing
 * old content" case. initialData becomes the query's real state.data
 * (query.js) and the error reducer preserves state.data, so a failed
 * background refetch keeps the last-good payload. The refetch itself
 * is untouched (staleTime stays 0, so it still runs on mount).
 * TanStack types initialData with a NonFunctionGuard conditional that a
 * generic TData can never be proven to satisfy, although every real
 * payload here is a JSON object; the cast is confined to this line.
 */
export function useLastGoodQuery<TData>(queryKey: string, queryFn: () => Promise<TData>): UseQueryResult<TData, Error> {
  const [lastGood] = useState(() => readLastGood<TData>(queryKey));
  const initialData = lastGood as unknown as UseQueryOptions<TData, Error, TData, string[]>["initialData"];
  const q = useQuery({ queryKey: [queryKey], queryFn, initialData });
  useEffect(() => {
    if (q.data !== undefined) writeLastGood(queryKey, q.data);
  }, [q.data, queryKey]);
  return q;
}
