/** ==============================================================
 * 🚧 Load error
 * ---------------------------------------------------------------
 * Explains why a console list did not load: a missing superadmin
 * session (401/403) links to auth, anything else says to retry.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { AUTH_URL } from "@/lib/api";
import { ApiError } from "@/lib/api-error";

/**
 * Shows a load failure.
 *
 * @param props - The failure.
 * @param props.error - What the load threw.
 * @param props.signInHref - Where to sign in, default auth.udawg.com.
 * @returns A short notice.
 */
export function LoadError({
  error,
  signInHref = AUTH_URL,
}: {
  error: unknown;
  signInHref?: string;
}) {
  if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
    return (
      <p className="note">
        This needs a superadmin session. <a href={signInHref}>Sign in</a>, then reload.
      </p>
    );
  }
  return (
    <p className="note">
      Could not load: {error instanceof Error ? error.message : "unknown error"}.
    </p>
  );
}
