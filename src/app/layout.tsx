/** ==============================================================
 * 🧱 Root layout
 * ---------------------------------------------------------------
 * Shared shell for every page: the console sidebar and the page.
 * The admin build never sets NEXT_PUBLIC_ANALYTICS, so the tracker
 * never loads here (ADMIN-03, D19).
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { SiteSidebar } from "@/components/site-sidebar";
import { AnalyticsScript } from "./analytics-script";
import "./globals.css";

export const metadata = {
  title: "UpDawg admin",
  description: "The UpDawg operations console.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="console">
        <SiteSidebar />
        {children}
        <AnalyticsScript />
      </body>
    </html>
  );
}
