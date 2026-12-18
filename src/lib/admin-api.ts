/** ==============================================================
 * 🛡️ Superadmin API client
 * ---------------------------------------------------------------
 * Reads the `/v1/admin/*` lists of com-udawg-api (API-03) for the
 * Users and Ledger pages, and the energy gauges from Prometheus
 * through Grafana's data source proxy on this host. The API checks
 * the superadmin role on the `.udawg.com` session cookie; this
 * client only reads. Points and energy never pass through a
 * JavaScript number (D14).
 *
 * HOW TO RUN:
 *   import { listUsers } from "@/lib/admin-api";
 *   const page = await listUsers({ q: "TFLB" });
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { AdminAuditLog } from "../types/admin-audit-log";
import type { AdminPage } from "../types/admin-page";
import type { AdminUser } from "../types/admin-user";
import type { EnergyReading } from "../types/energy-reading";
import { apiFetch } from "./api";
import { ApiError } from "./api-error";
import { GRAFANA_HREF } from "./nav";

/** Rows per page on the console lists. */
export const PAGE_SIZE = 50;

/** The Prometheus data source uid in Grafana (infra observability). */
export const PROMETHEUS_UID = "com-udawg-prometheus";

/**
 * Builds a query string from the set values only.
 *
 * @param params - Names and values; blank values are left out.
 * @returns `?a=1&b=2`, or an empty string.
 * @example
 * ```ts
 * toQuery({ q: "bob", offset: 0 }); // "?q=bob&offset=0"
 * ```
 */
export function toQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    const text = String(value).trim();
    if (text !== "") search.set(key, text);
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

/**
 * Lists users in the directory.
 *
 * @param filter - Search text, role, status and the window.
 * @param filter.q - Matches handle, wallet, Telegram id or name.
 * @param filter.role - `user`, `moderator` or `superadmin`.
 * @param filter.status - `active` or `banned`.
 * @param filter.offset - Rows to skip.
 * @returns One page of users.
 */
export async function listUsers(
  filter: { q?: string; role?: string; status?: string; offset?: number } = {},
): Promise<AdminPage<AdminUser>> {
  const body = await apiFetch<{ users: AdminUser[]; total: number; limit: number; offset: number }>(
    `/v1/admin/users${toQuery({ ...filter, limit: PAGE_SIZE })}`,
  );
  return { rows: body.users, total: body.total, limit: body.limit, offset: body.offset };
}

/**
 * Lists AdminAuditLog rows, newest first.
 *
 * @param filter - Action, target user and the window.
 * @param filter.action - Such as `ledger.adjust`.
 * @param filter.targetUserId - The affected user.
 * @param filter.offset - Rows to skip.
 * @returns One page of audit rows.
 */
export async function listAuditLogs(
  filter: { action?: string; targetUserId?: string; offset?: number } = {},
): Promise<AdminPage<AdminAuditLog>> {
  const body = await apiFetch<{
    logs: AdminAuditLog[];
    total: number;
    limit: number;
    offset: number;
  }>(`/v1/admin/audit${toQuery({ ...filter, limit: PAGE_SIZE })}`);
  return { rows: body.logs, total: body.total, limit: body.limit, offset: body.offset };
}

/** One instant-vector sample from the Prometheus query API. */
interface PromSample {
  metric: Record<string, string>;
  value: [number, string];
}

/**
 * Parses a Prometheus sample value into a whole bigint.
 *
 * @param text - The sample, such as `"1500000"` or `"1.5e+06"`.
 * @returns The value, or `null` when it is not a whole number.
 */
export function wholeSample(text: string): bigint | null {
  if (/^\d+$/.test(text)) return BigInt(text);
  const exp = /^(\d+)(?:\.(\d+))?e\+(\d+)$/i.exec(text);
  if (!exp) return null;
  const [, whole = "", fraction = "", power = "0"] = exp;
  const shift = Number(power) - fraction.length;
  if (shift < 0) return null;
  return BigInt(whole + fraction) * 10n ** BigInt(shift);
}

/**
 * Reads the sponsor and creator energy from Prometheus.
 *
 * @param base - Where Grafana answers, default this host's `/grafana/`.
 * @returns One reading per watched account, sorted by label.
 * @throws {ApiError} When Grafana refuses (for example, not signed in).
 */
export async function readEnergy(base = GRAFANA_HREF): Promise<EnergyReading[]> {
  const query = async (metric: string): Promise<PromSample[]> => {
    const path = `${base}api/datasources/proxy/uid/${PROMETHEUS_UID}/api/v1/query${toQuery({ query: metric })}`;
    const response = await fetch(path, {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new ApiError(response.status, path);
    const body = (await response.json()) as { data?: { result?: PromSample[] } };
    return body.data?.result ?? [];
  };
  const [limits, used] = await Promise.all([
    query("udawg_energy_limit"),
    query("udawg_energy_used"),
  ]);
  const usedBy = new Map(used.map((s) => [s.metric.account ?? "", wholeSample(s.value[1])]));
  const readings: EnergyReading[] = [];
  for (const sample of limits) {
    const account = sample.metric.account ?? "";
    const limit = wholeSample(sample.value[1]);
    if (!account || limit === null) continue;
    readings.push({
      account,
      address: sample.metric.address ?? "",
      limit,
      used: usedBy.get(account) ?? 0n,
    });
  }
  return readings.sort((a, b) => a.account.localeCompare(b.account));
}
