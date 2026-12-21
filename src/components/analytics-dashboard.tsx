"use client";

/** ==============================================================
 * 📊 Analytics dashboard
 * ---------------------------------------------------------------
 * Live visitor globe (`globe.gl`), WebSocket visitor stream
 * (`wss://admin.udawg.com/analytics/ws`), and aggregated report
 * tables (`GET /analytics/reports`) for `com-udawg-admin` (ADMIN-01).
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { useCallback, useEffect, useRef, useState } from "react";
import { LoadError } from "@/components/load-error";
import {
  ANALYTICS_WS_URL,
  fetchAnalyticsReport,
  formatLiveLocation,
  parseLiveGlobePoints,
} from "@/lib/analytics-client";
import type { AnalyticsReport } from "@/types/analytics-report";
import type { GlobePoint } from "@/types/globe-point";

const WINDOW_OPTIONS = [7, 30, 90] as const;

type SocketState = "connecting" | "live" | "disconnected";

/**
 * Renders the admin analytics globe, live visitor list, and report tables.
 *
 * @returns The analytics console body.
 */
export function AnalyticsDashboard() {
  const host = useRef<HTMLDivElement>(null);
  const globeRef = useRef<{ pointsData: (points: GlobePoint[]) => void } | null>(null);
  const latestPointsRef = useRef<GlobePoint[]>([]);

  const [days, setDays] = useState<number>(30);
  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [livePoints, setLivePoints] = useState<GlobePoint[]>([]);
  const [socketState, setSocketState] = useState<SocketState>("connecting");

  const applyReport = useCallback((next: AnalyticsReport) => {
    setReport(next);
    setLoading(false);
    setError(null);
    if (latestPointsRef.current.length === 0) {
      latestPointsRef.current = next.livePoints;
      setLivePoints(next.livePoints);
      globeRef.current?.pointsData(next.livePoints);
    }
  }, []);

  const loadReport = useCallback(
    async (windowDays: number) => {
      setLoading(true);
      setError(null);
      try {
        applyReport(await fetchAnalyticsReport(windowDays));
      } catch (err) {
        setError(err);
        setLoading(false);
      }
    },
    [applyReport],
  );

  useEffect(() => {
    let active = true;
    fetchAnalyticsReport(days).then(
      (next) => {
        if (active) applyReport(next);
      },
      (err: unknown) => {
        if (active) {
          setError(err);
          setLoading(false);
        }
      },
    );
    return () => {
      active = false;
    };
  }, [days, applyReport]);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let closed = false;
    let socket: WebSocket | undefined;

    void import("globe.gl").then(({ default: Globe }) => {
      if (closed) return;
      const globe = new Globe(element);
      globe.globeImageUrl("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg");
      globeRef.current = globe;
      if (latestPointsRef.current.length > 0) {
        globe.pointsData(latestPointsRef.current);
      }

      socket = new WebSocket(ANALYTICS_WS_URL);
      socket.onopen = () => {
        if (!closed) setSocketState("live");
      };
      socket.onclose = () => {
        if (!closed) setSocketState("disconnected");
      };
      socket.onerror = () => {
        if (!closed) setSocketState("disconnected");
      };
      socket.onmessage = (event: MessageEvent<string>) => {
        if (closed) return;
        const points = parseLiveGlobePoints(event.data);
        if (points === null) return;
        latestPointsRef.current = points;
        setLivePoints(points);
        globe.pointsData(points);
      };
    });

    return () => {
      closed = true;
      globeRef.current = null;
      socket?.close();
    };
  }, []);

  const displayLiveCount = socketState === "live" ? livePoints.length : (report?.liveCount ?? 0);

  return (
    <section>
      <div className="filters">
        <label>
          Window{" "}
          <select
            aria-label="Report window"
            value={days}
            onChange={(event) => {
              setDays(Number(event.target.value));
            }}
          >
            {WINDOW_OPTIONS.map((option) => (
              <option key={option} value={option}>
                Last {option} days
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          disabled={loading}
          onClick={() => {
            void loadReport(days);
          }}
        >
          {loading ? "Loading…" : "Refresh"}
        </button>
        <span className="note">
          Live stream ({ANALYTICS_WS_URL}): {socketState} · {displayLiveCount} active
        </span>
      </div>

      {error ? <LoadError error={error} /> : null}

      <div className="cards">
        <div className="card">
          <h2>Live globe</h2>
          <div ref={host} />
        </div>

        <div className="card">
          <h2>Live visitors ({displayLiveCount})</h2>
          {report && report.livePoints.length > 0 ? (
            <table className="grid">
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Coordinates</th>
                </tr>
              </thead>
              <tbody>
                {report.livePoints.map((point, index) => (
                  <tr key={`${String(index)}-${String(point.lat)}-${String(point.lng)}`}>
                    <td>{formatLiveLocation(point)}</td>
                    <td>
                      <code>
                        {point.lat.toFixed(2)}, {point.lng.toFixed(2)}
                      </code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : livePoints.length > 0 ? (
            <table className="grid">
              <thead>
                <tr>
                  <th>Coordinates</th>
                </tr>
              </thead>
              <tbody>
                {livePoints.map((point, index) => (
                  <tr key={`${String(index)}-${String(point.lat)}-${String(point.lng)}`}>
                    <td>
                      <code>
                        {point.lat.toFixed(2)}, {point.lng.toFixed(2)}
                      </code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="note">No active visitor coordinates in the last 60 seconds.</p>
          )}
        </div>
      </div>

      {report ? (
        <div className="cards">
          <div className="card">
            <h2>Top paths</h2>
            {report.topPaths.length > 0 ? (
              <table className="grid">
                <thead>
                  <tr>
                    <th>Path</th>
                    <th>Views</th>
                  </tr>
                </thead>
                <tbody>
                  {report.topPaths.map((row) => (
                    <tr key={row.path}>
                      <td>
                        <code>{row.path}</code>
                      </td>
                      <td>{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="note">No path traffic recorded in this window.</p>
            )}
          </div>

          <div className="card">
            <h2>Top countries</h2>
            {report.topCountries.length > 0 ? (
              <table className="grid">
                <thead>
                  <tr>
                    <th>Country</th>
                    <th>Hits</th>
                  </tr>
                </thead>
                <tbody>
                  {report.topCountries.map((row) => (
                    <tr key={row.country}>
                      <td>{row.country}</td>
                      <td>{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="note">No coarse country totals recorded yet.</p>
            )}
          </div>

          <div className="card">
            <h2>Top events</h2>
            {report.topEvents.length > 0 ? (
              <table className="grid">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Count</th>
                  </tr>
                </thead>
                <tbody>
                  {report.topEvents.map((row) => (
                    <tr key={row.eventName}>
                      <td>
                        <code>{row.eventName}</code>
                      </td>
                      <td>{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="note">No custom events recorded in this window.</p>
            )}
          </div>

          <div className="card">
            <h2>Daily pageviews</h2>
            {report.dailySeries.length > 0 ? (
              <table className="grid">
                <thead>
                  <tr>
                    <th>UTC day</th>
                    <th>Pageviews</th>
                  </tr>
                </thead>
                <tbody>
                  {report.dailySeries.map((row) => (
                    <tr key={row.day}>
                      <td>
                        <code>{row.day}</code>
                      </td>
                      <td>{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="note">No daily pageviews recorded in this window.</p>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
