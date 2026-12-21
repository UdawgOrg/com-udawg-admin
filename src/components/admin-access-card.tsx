"use client";

/** ==============================================================
 * 🛡️ Admin access & Grafana panel card
 * ---------------------------------------------------------------
 * Verifies the superadmin RBAC session against `api.udawg.com` and
 * offers an embedded `/grafana/` frame served behind Cloudflare
 * Zero Trust on `admin.udawg.com` (ADMIN-01).
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { useEffect, useState } from "react";
import { LoadError } from "@/components/load-error";
import { listUsers } from "@/lib/admin-api";
import { GRAFANA_HREF } from "@/lib/nav";

/**
 * Displays superadmin session verification status and optional Grafana panel frame.
 *
 * @returns Access check and embedded Grafana card.
 */
export function AdminAccessCard() {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [showGrafana, setShowGrafana] = useState(false);

  useEffect(() => {
    listUsers({ offset: 0 }).then(
      () => {
        setAuthorized(true);
      },
      (err: unknown) => {
        setAuthorized(false);
        setError(err);
      },
    );
  }, []);

  return (
    <section className="card">
      <h2>Zero Trust, superadmin RBAC &amp; Grafana</h2>
      {authorized === null ? <p className="note">Checking superadmin session…</p> : null}
      {authorized === true ? (
        <p className="note">Superadmin RBAC session verified against api.udawg.com.</p>
      ) : null}
      {authorized === false && error !== null ? <LoadError error={error} /> : null}
      <div className="filters">
        <button
          type="button"
          onClick={() => {
            setShowGrafana((prev) => !prev);
          }}
        >
          {showGrafana ? "Hide Grafana panel" : "Embed Grafana panel"}
        </button>
        <a href={GRAFANA_HREF}>Open Grafana ({GRAFANA_HREF})</a>
      </div>
      {showGrafana ? (
        <iframe
          className="grafana-frame"
          src={GRAFANA_HREF}
          title="UpDawg Grafana"
          loading="lazy"
        />
      ) : null}
    </section>
  );
}
