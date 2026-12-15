/** ==============================================================
 * ⚙️ Next.js config
 * ---------------------------------------------------------------
 * Static export only (D12): `next build` writes out/, which the
 * assets image copies into the read-only NGINX volume. No server,
 * no API routes, no image optimizer. `loadEnv()` reads `.envs/`
 * first, so the NEXT_PUBLIC_* values are set before Next inlines them.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { NextConfig } from "next";
import { loadEnv } from "./.devenv/lib/load-env.mjs";

loadEnv();

const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default config;
