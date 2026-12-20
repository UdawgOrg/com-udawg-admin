/** ==============================================================
 * 📦 Analytics report type
 * ---------------------------------------------------------------
 * Aggregated report shape served by `GET /analytics/reports` on
 * `com-udawg-analytics` behind Cloudflare Zero Trust (ADMIN-01).
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** Aggregated analytics report returned by `com-udawg-analytics`. */
export interface AnalyticsReport {
  liveCount: number;
  livePoints: {
    lat: number;
    lng: number;
    country: string | null;
    region: string | null;
    city: string | null;
  }[];
  topPaths: { path: string; count: number }[];
  topCountries: { country: string; count: number }[];
  topEvents: { eventName: string; count: number }[];
  dailySeries: { day: string; count: number }[];
}
