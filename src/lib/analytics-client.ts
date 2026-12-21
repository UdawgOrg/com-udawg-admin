/** ==============================================================
 * 📈 Analytics report & live socket helpers
 * ---------------------------------------------------------------
 * Fetches aggregated analytics reports from `GET /analytics/reports`
 * and parses live visitor coordinates from `/analytics/ws`
 * (`ADMIN-01`, D19). Never loads the visitor tracker script.
 *
 * HOW TO RUN:
 *   import { fetchAnalyticsReport, parseLiveGlobePoints } from "@/lib/analytics-client";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { AnalyticsReport } from "../types/analytics-report";
import type { GlobePoint } from "../types/globe-point";
import { ApiError } from "./api-error";

/** Live analytics WebSocket URL, inlined at build time. */
export const ANALYTICS_WS_URL =
  process.env.NEXT_PUBLIC_ANALYTICS_WS_URL ?? "wss://admin.udawg.com/analytics/ws";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const asFiniteNumber = (value: unknown, fallback = 0): number =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

const asNullableText = (value: unknown): string | null =>
  typeof value === "string" && value.trim() !== "" ? value : null;

/**
 * Clamps lookback days to the service range (`1..90`).
 *
 * @param days - Requested window in days.
 * @returns Clamped integer days.
 */
export function clampReportDays(days: number): number {
  if (!Number.isFinite(days)) return 30;
  return Math.min(90, Math.max(1, Math.trunc(days)));
}

/**
 * Derives the HTTP `/analytics/reports` URL from the configured WebSocket URL.
 *
 * @param days - Lookback window (`1..90`).
 * @param wsUrl - Override WebSocket URL for tests.
 * @returns Full HTTP(S) URL for `GET /analytics/reports`.
 */
export function analyticsReportsUrl(days = 30, wsUrl = ANALYTICS_WS_URL): string {
  const parsed = new URL(wsUrl);
  parsed.protocol = parsed.protocol === "ws:" ? "http:" : "https:";
  parsed.pathname = "/analytics/reports";
  parsed.search = `?days=${String(clampReportDays(days))}`;
  parsed.hash = "";
  return parsed.toString();
}

/**
 * Normalizes an arbitrary JSON payload into an `AnalyticsReport`.
 *
 * @param raw - Parsed JSON response.
 * @returns Safe report structure with missing fields defaulted cleanly.
 */
export function parseAnalyticsReport(raw: unknown): AnalyticsReport {
  const obj = isRecord(raw) ? raw : {};
  const livePoints = Array.isArray(obj.livePoints)
    ? obj.livePoints
        .filter(isRecord)
        .filter(
          (item) =>
            typeof item.lat === "number" &&
            Number.isFinite(item.lat) &&
            typeof item.lng === "number" &&
            Number.isFinite(item.lng),
        )
        .map((item) => ({
          lat: item.lat as number,
          lng: item.lng as number,
          country: asNullableText(item.country),
          region: asNullableText(item.region),
          city: asNullableText(item.city),
        }))
    : [];

  const readCounts = <K extends string>(
    rows: unknown,
    key: K,
  ): (Record<K, string> & { count: number })[] =>
    Array.isArray(rows)
      ? rows
          .filter(isRecord)
          .filter((item) => typeof item[key] === "string")
          .map(
            (item) =>
              ({
                [key]: item[key] as string,
                count: asFiniteNumber(item.count),
              }) as Record<K, string> & { count: number },
          )
      : [];

  return {
    liveCount: asFiniteNumber(obj.liveCount),
    livePoints,
    topPaths: readCounts(obj.topPaths, "path"),
    topCountries: readCounts(obj.topCountries, "country"),
    topEvents: readCounts(obj.topEvents, "eventName"),
    dailySeries: readCounts(obj.dailySeries, "day"),
  };
}

/**
 * Parses live globe point snapshots sent on `/analytics/ws`.
 *
 * @param raw - Raw WebSocket text frame.
 * @returns Valid finite `{ lat, lng }` points, or `null` when malformed.
 */
export function parseLiveGlobePoints(raw: string): GlobePoint[] | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(parsed)) return null;
  return parsed
    .filter(isRecord)
    .filter(
      (item) =>
        typeof item.lat === "number" &&
        Number.isFinite(item.lat) &&
        typeof item.lng === "number" &&
        Number.isFinite(item.lng),
    )
    .map((item) => ({ lat: item.lat as number, lng: item.lng as number }));
}

/**
 * Formats a coarse live visitor location without exposing personal data.
 *
 * @param point - Live coordinate and optional coarse geo labels.
 * @returns Human-readable location string.
 */
export function formatLiveLocation(point: {
  lat: number;
  lng: number;
  country: string | null;
  region: string | null;
  city: string | null;
}): string {
  const parts = [point.city, point.region, point.country].filter(
    (part): part is string => typeof part === "string" && part.trim() !== "",
  );
  return parts.length > 0 ? parts.join(", ") : `${point.lat.toFixed(2)}, ${point.lng.toFixed(2)}`;
}

/**
 * Fetches aggregated analytics reports behind Zero Trust (`credentials: "include"`).
 *
 * @param days - Lookback window (`1..90`).
 * @param wsUrl - Optional WebSocket URL override.
 * @returns Parsed analytics report.
 * @throws {ApiError} When the analytics endpoint responds with a non-2xx status.
 */
export async function fetchAnalyticsReport(
  days = 30,
  wsUrl = ANALYTICS_WS_URL,
): Promise<AnalyticsReport> {
  const url = analyticsReportsUrl(days, wsUrl);
  const response = await fetch(url, {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new ApiError(response.status, url);
  return parseAnalyticsReport(await response.json());
}
