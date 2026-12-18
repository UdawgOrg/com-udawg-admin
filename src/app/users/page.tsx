/** ==============================================================
 * 👥 Users page
 * ---------------------------------------------------------------
 * The user directory (ADMIN-02).
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { UsersView } from "@/components/users-view";
import { pageFor } from "@/lib/nav";

const page = pageFor("/users/");

export const metadata = { title: `${page.label} · UpDawg admin` };

export default function UsersPage() {
  return (
    <main className="page">
      <h1>{page.label}</h1>
      <p>{page.summary}</p>
      <UsersView />
    </main>
  );
}
