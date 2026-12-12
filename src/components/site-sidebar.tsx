/** ==============================================================
 * 🧭 Sidebar
 * ---------------------------------------------------------------
 * The console navigation: Overview, the pages in NAV_PAGES, and
 * Grafana, which NGINX serves on the same host.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import Link from "next/link";
import { GRAFANA_HREF, NAV_PAGES } from "@/lib/nav";

/**
 * The sidebar shown on every page.
 *
 * @returns The navigation element.
 */
export function SiteSidebar() {
  return (
    <nav className="sidebar" aria-label="Console">
      <Link href="/" className="brand">
        UpDawg <span className="brand-tag">admin</span>
      </Link>
      <ul>
        <li>
          <Link href="/">Overview</Link>
        </li>
        {NAV_PAGES.map((page) => (
          <li key={page.href}>
            <Link href={page.href}>{page.label}</Link>
          </li>
        ))}
        <li>
          <a href={GRAFANA_HREF}>Grafana</a>
        </li>
      </ul>
    </nav>
  );
}
