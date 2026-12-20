/** ==============================================================
 * 🧪 Analytics client tests (ADMIN-01)
 * ---------------------------------------------------------------
 * Pins `/analytics/reports` URL resolution from the WebSocket URL,
 * report payload sanitization, live globe coordinate parsing, and
 * Zero Trust / error handling. No network.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { afterEach, describe, expect, it, vi } from "vitest";
import {
  analyticsReportsUrl,
  clampReportDays,
  fetchAnalyticsReport,
  formatLiveLocation,
  parseAnalyticsReport,
  parseLiveGlobePoints,
} from "../../src/lib/analytics-client";
import { ApiError } from "../../src/lib/api-error";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("analyticsReportsUrl", () => {
  it("maps wss:// and ws:// WebSocket URLs to /analytics/reports with clamped days", () => {
    expect(analyticsReportsUrl(7, "wss://admin.udawg.com/analytics/ws")).toBe(
      "https://admin.udawg.com/analytics/reports?days=7",
    );
    expect(analyticsReportsUrl(120, "ws://localhost:4003/analytics/ws")).toBe(
      "http://localhost:4003/analytics/reports?days=90",
    );
    expect(clampReportDays(0)).toBe(1);
    expect(clampReportDays(Number.NaN)).toBe(30);
  });
});

describe("parseAnalyticsReport and live parsing", () => {
  it("normalizes valid and partial payloads cleanly", () => {
    const parsed = parseAnalyticsReport({
      liveCount: 2,
      livePoints: [
        { lat: 52.37, lng: 4.9, country: "NL", region: "NH", city: "Amsterdam" },
        { lat: "bad", lng: 1 },
      ],
      topPaths: [{ path: "/reserve/", count: 14 }, null],
      topCountries: [{ country: "NL", count: 9 }],
      topEvents: [{ eventName: "swap_quote", count: 3 }],
      dailySeries: [{ day: "2026-12-20", count: 22 }],
    });
    expect(parsed.liveCount).toBe(2);
    expect(parsed.livePoints).toEqual([
      { lat: 52.37, lng: 4.9, country: "NL", region: "NH", city: "Amsterdam" },
    ]);
    expect(parsed.topPaths).toEqual([{ path: "/reserve/", count: 14 }]);
    expect(parsed.topCountries).toEqual([{ country: "NL", count: 9 }]);
    expect(parsed.topEvents).toEqual([{ eventName: "swap_quote", count: 3 }]);
    expect(parsed.dailySeries).toEqual([{ day: "2026-12-20", count: 22 }]);
  });

  it("parses valid WS globe snapshots and formats coarse locations", () => {
    expect(parseLiveGlobePoints('[{"lat":1.5,"lng":-2.5},{"lat":null,"lng":0}]')).toEqual([
      { lat: 1.5, lng: -2.5 },
    ]);
    expect(parseLiveGlobePoints("not-json")).toBeNull();
    expect(
      formatLiveLocation({ lat: 52.37, lng: 4.9, country: "NL", region: null, city: "Amsterdam" }),
    ).toBe("Amsterdam, NL");
    expect(
      formatLiveLocation({ lat: 52.37, lng: 4.9, country: null, region: null, city: null }),
    ).toBe("52.37, 4.90");
  });
});

describe("fetchAnalyticsReport", () => {
  it("requests /analytics/reports with credentials and throws ApiError on 403", async () => {
    const okMock = vi.fn(() =>
      Promise.resolve(
        Response.json({
          liveCount: 1,
          livePoints: [],
          topPaths: [{ path: "/", count: 5 }],
          topCountries: [],
          topEvents: [],
          dailySeries: [],
        }),
      ),
    );
    vi.stubGlobal("fetch", okMock);
    const report = await fetchAnalyticsReport(30, "wss://admin.udawg.com/analytics/ws");
    expect(report.liveCount).toBe(1);
    expect(okMock).toHaveBeenCalledWith(
      "https://admin.udawg.com/analytics/reports?days=30",
      expect.objectContaining({ credentials: "include" }),
    );

    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(new Response("", { status: 403 }))),
    );
    await expect(fetchAnalyticsReport(30, "wss://admin.udawg.com/analytics/ws")).rejects.toThrow(
      ApiError,
    );
  });
});
