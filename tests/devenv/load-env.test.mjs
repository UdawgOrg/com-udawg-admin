/** ==============================================================
 * 🧪 Load env tests
 * ---------------------------------------------------------------
 * Hermetic tests for `.devenv/lib/load-env.mjs` against a temp
 * repo root: the file order per NODE_ENV, the first value wins,
 * and a missing `.envs/` loads nothing.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { envFilesFor, loadEnv } from "../../.devenv/lib/load-env.mjs";

const KEYS = ["UDAWG_TEST_A", "UDAWG_TEST_B", "UDAWG_TEST_C"];

describe("load-env", () => {
  let root = "";
  let savedMode;

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), "admin-load-env-"));
    savedMode = process.env.NODE_ENV;
    for (const key of KEYS) Reflect.deleteProperty(process.env, key);
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
    if (savedMode === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = savedMode;
    for (const key of KEYS) Reflect.deleteProperty(process.env, key);
  });

  it("lists the files for a mode, highest priority first", () => {
    expect(envFilesFor("test")).toEqual([".env.test.local", ".env.local", ".env"]);
  });

  it("loads nothing when .envs/ is missing", () => {
    expect(loadEnv(root)).toEqual([]);
  });

  it("keeps the first value set and never replaces process.env", () => {
    const dir = path.join(root, ".envs");
    mkdirSync(dir);
    writeFileSync(path.join(dir, ".env.test.local"), "UDAWG_TEST_A=mode\n");
    writeFileSync(path.join(dir, ".env.local"), "UDAWG_TEST_A=local\nUDAWG_TEST_B=local\n");
    writeFileSync(path.join(dir, ".env"), "UDAWG_TEST_B=base\nUDAWG_TEST_C=base\n");
    process.env.NODE_ENV = "test";
    process.env.UDAWG_TEST_C = "shell";

    expect(loadEnv(root)).toEqual([".env.test.local", ".env.local", ".env"]);
    expect(process.env.UDAWG_TEST_A).toBe("mode");
    expect(process.env.UDAWG_TEST_B).toBe("local");
    expect(process.env.UDAWG_TEST_C).toBe("shell");
  });
});
