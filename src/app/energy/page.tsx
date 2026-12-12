/** ==============================================================
 * 📄 Energy page
 * ---------------------------------------------------------------
 * Placeholder until its backlog issue ships; see src/lib/nav.ts.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { ComingSoon } from "@/components/coming-soon";
import { pageFor } from "@/lib/nav";

const page = pageFor("/energy/");

export const metadata = { title: `${page.label} · UpDawg admin` };

export default function EnergyPage() {
  return <ComingSoon page={page} />;
}
