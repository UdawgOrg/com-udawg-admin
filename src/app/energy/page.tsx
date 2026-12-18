/** ==============================================================
 * ⚡ Energy page
 * ---------------------------------------------------------------
 * The energy sponsorship budget (ADMIN-02).
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { EnergyView } from "@/components/energy-view";
import { pageFor } from "@/lib/nav";

const page = pageFor("/energy/");

export const metadata = { title: `${page.label} · UpDawg admin` };

export default function EnergyPage() {
  return (
    <main className="page">
      <h1>{page.label}</h1>
      <p>{page.summary}</p>
      <EnergyView />
    </main>
  );
}
