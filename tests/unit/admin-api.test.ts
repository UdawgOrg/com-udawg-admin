/** ==============================================================
 * 🧪 Superadmin API client tests
 * ---------------------------------------------------------------
 * Pins the /v1/admin query strings, the page mapping, and the
 * energy read through Grafana's Prometheus proxy as bigint.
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
  listAuditLogs,
  listUsers,
  PAGE_SIZE,
  readEnergy,
  toQuery,
  wholeSample,
} from "../../src/lib/admin-api";
import { ApiError } from "../../src/lib/api-error";

afterEach(() => {
  vi.unstubAllGlobals();
});

const urlOf = (mock: ReturnType<typeof vi.fn>, call = 0): string =>
  String((mock.mock.calls[call] as unknown[])[0]);

describe("toQuery", () => {
  it("keeps only set values", () => {
    expect(toQuery({ q: " bob ", role: "", status: undefined, offset: 0 })).toBe("?q=bob&offset=0");
    expect(toQuery({})).toBe("");
  });
});

describe("listUsers and listAuditLogs", () => {
  it("asks for one page and maps the rows", async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve(Response.json({ users: [{ userId: "u1" }], total: 1, limit: 50, offset: 0 })),
    );
    vi.stubGlobal("fetch", fetchMock);
    const page = await listUsers({ q: "TFLB", offset: 50 });
    expect(page.rows).toHaveLength(1);
    expect(urlOf(fetchMock)).toBe(
      `https://api.udawg.com/v1/admin/users?q=TFLB&offset=50&limit=${String(PAGE_SIZE)}`,
    );
  });

  it("filters the audit log by action", async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve(Response.json({ logs: [], total: 0, limit: 50, offset: 0 })),
    );
    vi.stubGlobal("fetch", fetchMock);
    await listAuditLogs({ action: "ledger.adjust", targetUserId: "" });
    expect(urlOf(fetchMock)).toBe(
      "https://api.udawg.com/v1/admin/audit?action=ledger.adjust&limit=50",
    );
  });

  it("throws ApiError without a superadmin session", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(new Response("", { status: 403 }))),
    );
    await expect(listUsers()).rejects.toBeInstanceOf(ApiError);
  });
});

describe("energy", () => {
  it("parses whole samples, including exponent form, as bigint", () => {
    expect(wholeSample("1500000")).toBe(1_500_000n);
    expect(wholeSample("1.5e+06")).toBe(1_500_000n);
    expect(wholeSample("1.25")).toBeNull();
    expect(wholeSample("NaN")).toBeNull();
  });

  it("joins limit and used per account through the Grafana proxy", async () => {
    const result = (metric: string, values: [string, string][]) =>
      Response.json({
        data: {
          result: values.map(([account, value]) => ({
            metric: { __name__: metric, account, address: `T${account}` },
            value: [0, value],
          })),
        },
      });
    const fetchMock = vi.fn((url: string) =>
      Promise.resolve(
        url.includes("udawg_energy_limit")
          ? result("udawg_energy_limit", [
              ["sponsor", "1000000"],
              ["creator", "500"],
            ])
          : result("udawg_energy_used", [["sponsor", "250000"]]),
      ),
    );
    vi.stubGlobal("fetch", fetchMock);
    const rows = await readEnergy();
    expect(urlOf(fetchMock)).toBe(
      "/grafana/api/datasources/proxy/uid/com-udawg-prometheus/api/v1/query?query=udawg_energy_limit",
    );
    expect(rows).toEqual([
      { account: "creator", address: "Tcreator", limit: 500n, used: 0n },
      { account: "sponsor", address: "Tsponsor", limit: 1_000_000n, used: 250_000n },
    ]);
  });
});
