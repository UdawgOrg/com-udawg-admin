/** ==============================================================
 * 📒 Ledger page
 * ---------------------------------------------------------------
 * The AdminAuditLog viewer and ledger adjustments (ADMIN-02).
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { AuditView } from "@/components/audit-view";
import { pageFor } from "@/lib/nav";

const page = pageFor("/ledger/");

export const metadata = { title: `${page.label} · UpDawg admin` };

export default function LedgerPage() {
  return (
    <main className="page">
      <h1>{page.label}</h1>
      <p>{page.summary}</p>
      <AuditView />
    </main>
  );
}
