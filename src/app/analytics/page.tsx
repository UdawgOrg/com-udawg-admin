/** ==============================================================
 * 🌍 Admin analytics page
 * ---------------------------------------------------------------
 * Renders live globe, visitor coordinates, and report tables from
 * com-udawg-analytics behind Zero Trust (ADMIN-01).
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { AnalyticsDashboard } from "@/components/analytics-dashboard";
import { pageFor } from "@/lib/nav";

const page = pageFor("/analytics/");

export const metadata = { title: `${page.label} · UpDawg admin` };

export default function AnalyticsPage() {
  return (
    <main className="page">
      <h1>{page.label}</h1>
      <p>{page.summary}</p>
      <AnalyticsDashboard />
    </main>
  );
}
