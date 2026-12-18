/** ==============================================================
 * ⚡ Energy reading
 * ---------------------------------------------------------------
 * One sponsor or creator account from the udawg_energy_* metrics, as bigint energy units.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/** Energy of one watched account. */
export interface EnergyReading {
  /** The account label, such as `sponsor`. */
  readonly account: string;
  readonly address: string;
  /** Energy per day the account can spend. */
  readonly limit: bigint;
  /** Energy used in the current window. */
  readonly used: bigint;
}
