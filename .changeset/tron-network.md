---
"com-udawg-admin": minor
---

⛓️ The console now builds for the network named by `NEXT_PUBLIC_TRON_NETWORK` (D25): `mainnet` in production, `shasta` in development, `local` with the TRE node. The sidebar shows the network, and a blank or unknown value fails the build instead of falling back to mainnet.
