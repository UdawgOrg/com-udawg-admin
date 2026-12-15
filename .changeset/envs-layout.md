---
"com-udawg-admin": minor
---

I added the shared `.envs/` layout: five documented samples, `npm run env:init` (also run by `prepare`) and `npm run env:check` (part of `npm run check`). `next.config.ts` and `npm run nextjs:dev` load `.envs/` with Node's built-in `process.loadEnvFile`, and the dev server starts on `PORT` (3001 locally). The analytics globe now reads its WebSocket from `NEXT_PUBLIC_ANALYTICS_WS_URL`, defaulting to `wss://admin.udawg.com/analytics/ws`.
