/** ==============================================================
 * 🏠 Overview
 * ---------------------------------------------------------------
 * The console's landing page: what each part does and its issue.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import Link from "next/link";
import { AdminAccessCard } from "@/components/admin-access-card";
import { NAV_PAGES } from "@/lib/nav";

export default function Page() {
  return (
    <main className="page">
      <h1>Operations console</h1>
      <p>
        admin.udawg.com sits behind Cloudflare Zero Trust, and only superadmins get in (ADMIN-01).
        It reads the platform through api.udawg.com and never holds a key or moves funds.
      </p>
      <AdminAccessCard />
      <ul className="cards">
        {NAV_PAGES.map((page) => (
          <li key={page.href} className="card">
            <h2>
              <Link href={page.href}>{page.label}</Link>
            </h2>
            <p>{page.summary}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
