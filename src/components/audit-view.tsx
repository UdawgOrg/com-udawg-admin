"use client";

/** ==============================================================
 * 📒 Audit view
 * ---------------------------------------------------------------
 * The AdminAuditLog viewer (ADMIN-02): every superadmin action,
 * newest first, filtered by action or target user. Ledger
 * adjustments appear as `ledger.adjust` rows with their diff, which
 * is the RewardLedger audit trail.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { useCallback, useEffect, useState } from "react";
import { LoadError } from "@/components/load-error";
import { Pager } from "@/components/pager";
import { listAuditLogs } from "@/lib/admin-api";
import type { AdminAuditLog } from "@/types/admin-audit-log";
import type { AdminPage } from "@/types/admin-page";

/** Filters offered in the action list. */
const ACTIONS = ["", "ledger.adjust", "user.ban", "user.unban"] as const;

/**
 * Renders the audit log.
 *
 * @returns The audit table with filters and paging.
 */
export function AuditView() {
  const [action, setAction] = useState<string>("");
  const [target, setTarget] = useState("");
  const [offset, setOffset] = useState(0);
  const [page, setPage] = useState<AdminPage<AdminAuditLog> | null>(null);
  const [error, setError] = useState<unknown>(null);

  const load = useCallback(async (filter: { action: string; target: string; offset: number }) => {
    setError(null);
    try {
      setPage(
        await listAuditLogs({
          action: filter.action,
          targetUserId: filter.target,
          offset: filter.offset,
        }),
      );
    } catch (e) {
      setError(e);
    }
  }, []);

  useEffect(() => {
    listAuditLogs().then(setPage, setError);
  }, []);

  return (
    <section>
      <form
        className="filters"
        onSubmit={(event) => {
          event.preventDefault();
          setOffset(0);
          void load({ action, target, offset: 0 });
        }}
      >
        <select
          aria-label="Action"
          value={action}
          onChange={(event) => {
            setAction(event.target.value);
          }}
        >
          {ACTIONS.map((name) => (
            <option key={name} value={name}>
              {name || "Every action"}
            </option>
          ))}
        </select>
        <input
          aria-label="Target user id"
          placeholder="Target user id"
          value={target}
          onChange={(event) => {
            setTarget(event.target.value);
          }}
        />
        <button type="submit">Filter</button>
      </form>
      {error ? <LoadError error={error} /> : null}
      {page ? (
        <>
          <table className="grid">
            <thead>
              <tr>
                <th>When</th>
                <th>Action</th>
                <th>Actor</th>
                <th>Target</th>
                <th>Diff</th>
              </tr>
            </thead>
            <tbody>
              {page.rows.map((log) => (
                <tr key={log.id}>
                  <td>{log.createdAt}</td>
                  <td>{log.action}</td>
                  <td>
                    <code>{log.actorId}</code>
                  </td>
                  <td>
                    <code>{log.targetUserId ?? "—"}</code>
                  </td>
                  <td>
                    <code className="diff">{log.diff}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pager
            total={page.total}
            offset={offset}
            onMove={(next) => {
              setOffset(next);
              void load({ action, target, offset: next });
            }}
          />
        </>
      ) : null}
    </section>
  );
}
