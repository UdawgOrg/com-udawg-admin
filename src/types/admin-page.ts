/** ==============================================================
 * 📄 Admin page
 * ---------------------------------------------------------------
 * One page of a /v1/admin list: the rows, the total and the window.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** A page of rows from a /v1/admin list. */
export interface AdminPage<T> {
  readonly rows: readonly T[];
  readonly total: number;
  readonly limit: number;
  readonly offset: number;
}
