/** ==============================================================
 * 🧪 No tracker on admin (ADMIN-03)
 * ---------------------------------------------------------------
 * D19 keeps the analytics tracker off admin.udawg.com. These tests
 * fail if a build path could turn it on: the Dockerfile default,
 * the release workflow, the env samples, or the script component.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (file: string): string =>
  readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");

describe("the tracker stays off admin (D19)", () => {
  it("builds the image with an empty NEXT_PUBLIC_ANALYTICS", () => {
    expect(read("Dockerfile")).toMatch(/^ARG NEXT_PUBLIC_ANALYTICS=""$/m);
  });

  it("never passes --analytics or sets the flag in a workflow", () => {
    for (const file of ["ci.yml", "release.yml"]) {
      const text = read(`.github/workflows/${file}`);
      expect(text).not.toMatch(/--analytics/);
      expect(text).not.toMatch(/NEXT_PUBLIC_ANALYTICS:\s*["']?1/);
    }
  });

  it("leaves NEXT_PUBLIC_ANALYTICS empty in every env sample", () => {
    const samples = readdirSync(new URL("../../.envs/", import.meta.url)).filter((name) =>
      name.endsWith(".sample"),
    );
    expect(samples.length).toBeGreaterThan(0);
    for (const name of samples) {
      const value = /^NEXT_PUBLIC_ANALYTICS=(.*)$/m.exec(read(`.envs/${name}`))?.[1] ?? "";
      expect(value.trim(), name).toBe("");
    }
  });

  it("renders the script only when the flag is exactly 1", () => {
    expect(read("src/app/analytics-script.tsx")).toContain(
      'process.env.NEXT_PUBLIC_ANALYTICS === "1"',
    );
  });
});
