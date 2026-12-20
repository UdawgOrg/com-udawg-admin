/** ==============================================================
 * 🌐 Live globe coordinate type
 * ---------------------------------------------------------------
 * Non-PII geographic point emitted over `wss://admin.udawg.com/analytics/ws`.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** Active visitor coordinate point rendered on `globe.gl`. */
export interface GlobePoint {
  lat: number;
  lng: number;
}
