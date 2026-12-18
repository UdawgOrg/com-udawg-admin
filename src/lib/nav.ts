/** ==============================================================
 * 🧭 Navigation
 * ---------------------------------------------------------------
 * The console's pages and the backlog issue that fills each one, so
 * the sidebar, the overview and the placeholders stay in step.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** One page of the console. */
export interface NavPage {
  href: string;
  label: string;
  summary: string;
  issue: { id: string; number: number };
}

/** The repository the issues live in. */
export const ISSUES_URL = "https://github.com/UdawgOrg/com-udawg-admin/issues";

/** Grafana, which NGINX serves on the same host behind Zero Trust. */
export const GRAFANA_HREF = "/grafana/";

/** The pages after Overview, in sidebar order. */
export const NAV_PAGES: readonly NavPage[] = [
  {
    href: "/users/",
    label: "Users",
    summary:
      "The user directory: wallets, linked Telegram accounts, roles and imported bot balances.",
    issue: { id: "ADMIN-02", number: 2 },
  },
  {
    href: "/ledger/",
    label: "Ledger",
    summary: "The RewardLedger audit and the AdminAuditLog viewer.",
    issue: { id: "ADMIN-02", number: 2 },
  },
  {
    href: "/energy/",
    label: "Energy",
    summary:
      "The energy sponsorship budget: what the contracts spend and what is left, from Prometheus through Grafana.",
    issue: { id: "ADMIN-02", number: 2 },
  },
  {
    href: "/analytics/",
    label: "Analytics",
    summary: "The live visitor globe, report tables and the live list from com-udawg-analytics.",
    issue: { id: "ADMIN-01", number: 1 },
  },
];

/**
 * Finds a page by its path.
 *
 * @param href - The path, for example `/users/`.
 * @returns The page.
 * @throws {Error} When no page has that path.
 */
export function pageFor(href: string): NavPage {
  const page = NAV_PAGES.find((p) => p.href === href);
  if (!page) throw new Error(`no console page at ${href}`);
  return page;
}
