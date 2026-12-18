/** ==============================================================
 * ↔️ Pager
 * ---------------------------------------------------------------
 * Previous and next buttons for the console lists (PAGE_SIZE rows).
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { PAGE_SIZE } from "@/lib/admin-api";

/**
 * Previous and next buttons for a list window.
 *
 * @param props - The window.
 * @param props.total - Rows in all pages.
 * @param props.offset - First row shown.
 * @param props.onMove - Called with the new offset.
 * @returns The pager.
 */
export function Pager({
  total,
  offset,
  onMove,
}: {
  total: number;
  offset: number;
  onMove: (offset: number) => void;
}) {
  const last = Math.min(offset + PAGE_SIZE, total);
  return (
    <p className="pager">
      <button
        type="button"
        disabled={offset === 0}
        onClick={() => {
          onMove(Math.max(0, offset - PAGE_SIZE));
        }}
      >
        Previous
      </button>{" "}
      {total === 0 ? "No rows" : `${String(offset + 1)}–${String(last)} of ${String(total)}`}{" "}
      <button
        type="button"
        disabled={last >= total}
        onClick={() => {
          onMove(offset + PAGE_SIZE);
        }}
      >
        Next
      </button>
    </p>
  );
}
