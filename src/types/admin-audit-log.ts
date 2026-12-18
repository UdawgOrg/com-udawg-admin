/** ==============================================================
 * 📒 Admin audit log
 * ---------------------------------------------------------------
 * One AdminAuditLog row from GET /v1/admin/audit in com-udawg-api.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** One superadmin action. */
export interface AdminAuditLog {
  readonly id: string;
  readonly actorId: string;
  readonly targetUserId?: string | null;
  /** Such as `user.ban` or `ledger.adjust`. */
  readonly action: string;
  /** JSON before/after diff. */
  readonly diff: string;
  readonly createdAt: string;
}
