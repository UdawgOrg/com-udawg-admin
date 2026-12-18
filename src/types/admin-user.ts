/** ==============================================================
 * 👤 Admin user
 * ---------------------------------------------------------------
 * One row of GET /v1/admin/users in com-udawg-api (API-03). Points stay decimal strings (D14).
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** A user in the superadmin directory. */
export interface AdminUser {
  readonly userId: string;
  readonly handle: string | null;
  readonly primaryAddress: string | null;
  readonly telegramUserId: string | null;
  readonly name: string | null;
  readonly role: "user" | "moderator" | "superadmin";
  readonly status: "active" | "banned";
  readonly platformBanned: boolean;
  readonly banReason: string | null;
  readonly joinedAt: string | null;
  readonly linkedProviders: readonly { provider: string; providerId: string }[];
  /** Imported bot record from com-udawg-legacy-bot-db, when linked. */
  readonly legacy: { readonly botWalletBalanceTRX: string; readonly rp: string } | null;
  /** Live point totals as decimal strings. */
  readonly points: { readonly rp: string; readonly xp: string; readonly entryCount: number };
}
