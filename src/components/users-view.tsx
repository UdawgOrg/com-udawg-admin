"use client";

/** ==============================================================
 * 👥 Users view
 * ---------------------------------------------------------------
 * The user directory (ADMIN-02): search by handle, wallet, Telegram
 * id or name, with role, status, live points and the imported bot
 * balance from com-udawg-legacy-bot-db. Read only: bans and ledger
 * adjustments stay API calls with their own audit rows.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { useCallback, useEffect, useState } from "react";
import { LoadError } from "@/components/load-error";
import { Pager } from "@/components/pager";
import { listUsers } from "@/lib/admin-api";
import type { AdminPage } from "@/types/admin-page";
import type { AdminUser } from "@/types/admin-user";

/**
 * Renders the directory.
 *
 * @returns The users table with search and paging.
 */
export function UsersView() {
  const [q, setQ] = useState("");
  const [offset, setOffset] = useState(0);
  const [page, setPage] = useState<AdminPage<AdminUser> | null>(null);
  const [error, setError] = useState<unknown>(null);

  const load = useCallback(async (search: string, from: number) => {
    setError(null);
    try {
      setPage(await listUsers({ q: search, offset: from }));
    } catch (e) {
      setError(e);
    }
  }, []);

  useEffect(() => {
    listUsers().then(setPage, setError);
  }, []);

  return (
    <section>
      <form
        className="filters"
        onSubmit={(event) => {
          event.preventDefault();
          setOffset(0);
          void load(q, 0);
        }}
      >
        <input
          aria-label="Search users"
          placeholder="Handle, wallet, Telegram id or name"
          value={q}
          onChange={(event) => {
            setQ(event.target.value);
          }}
        />
        <button type="submit">Search</button>
      </form>
      {error ? <LoadError error={error} /> : null}
      {page ? (
        <>
          <table className="grid">
            <thead>
              <tr>
                <th>User</th>
                <th>Wallet</th>
                <th>Telegram</th>
                <th>Role</th>
                <th>Status</th>
                <th>RP</th>
                <th>XP</th>
                <th>Bot TRX</th>
              </tr>
            </thead>
            <tbody>
              {page.rows.map((user) => (
                <tr key={user.userId}>
                  <td>{user.handle ?? user.name ?? user.userId}</td>
                  <td>
                    <code>{user.primaryAddress ?? "—"}</code>
                  </td>
                  <td>{user.telegramUserId ?? "—"}</td>
                  <td>{user.role}</td>
                  <td title={user.banReason ?? undefined}>{user.status}</td>
                  <td>{user.points.rp}</td>
                  <td>{user.points.xp}</td>
                  <td>{user.legacy?.botWalletBalanceTRX ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pager
            total={page.total}
            offset={offset}
            onMove={(next) => {
              setOffset(next);
              void load(q, next);
            }}
          />
        </>
      ) : null}
    </section>
  );
}
