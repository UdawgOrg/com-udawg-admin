"use client";

/** ==============================================================
 * ⚡ Energy view
 * ---------------------------------------------------------------
 * The energy sponsorship budget (ADMIN-02): limit, used and left
 * for each watched account, from the udawg_energy_* gauges that
 * `energy:metrics` exports to Prometheus. It reads through Grafana
 * on this host, so a Grafana sign-in is needed first.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { useEffect, useState } from "react";
import { LoadError } from "@/components/load-error";
import { readEnergy } from "@/lib/admin-api";
import { GRAFANA_HREF } from "@/lib/nav";
import type { EnergyReading } from "@/types/energy-reading";

/**
 * Renders the energy table.
 *
 * @returns The budget per account.
 */
export function EnergyView() {
  const [rows, setRows] = useState<EnergyReading[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    readEnergy().then(setRows, setError);
  }, []);

  if (error) return <LoadError error={error} signInHref={GRAFANA_HREF} />;
  if (!rows) return <p className="note">Reading Prometheus…</p>;
  if (rows.length === 0) return <p className="note">No energy accounts are exported yet.</p>;
  return (
    <table className="grid">
      <thead>
        <tr>
          <th>Account</th>
          <th>Address</th>
          <th>Limit / day</th>
          <th>Used</th>
          <th>Left</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.account}>
            <td>{row.account}</td>
            <td>
              <code>{row.address}</code>
            </td>
            <td>{row.limit.toString()}</td>
            <td>{row.used.toString()}</td>
            <td>{(row.limit > row.used ? row.limit - row.used : 0n).toString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
