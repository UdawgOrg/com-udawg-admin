<!--
 Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 SPDX-License-Identifier: Apache-2.0
-->

# 🛡️ UpDawg Admin Console (`com-udawg-admin`)

This repo is `admin.udawg.com`, the UpDawg operations console. I built it from [`com-udawg-tpl-nextjs`](https://github.com/UdawgOrg/com-udawg-tpl-nextjs), so it is a Next.js 16 static export (`output: "export"`, D12) with no server code and no API routes. It sits behind Cloudflare Zero Trust with superadmin RBAC, reads the platform through `api.udawg.com`, and never holds a key or moves funds (D2). The design lives in `com-udawg-infra` (`manuals/PLAN.md` ADMIN-01 to ADMIN-03).

Today it is the console shell: the sidebar, the pages, the analytics globe page and the release pipeline. Each page names the issue that fills it.

## 📑 Table of Contents

- [🛡️ UpDawg Admin Console (`com-udawg-admin`)](#️-updawg-admin-console-com-udawg-admin)
  - [📑 Table of Contents](#-table-of-contents)
  - [🧭 1. Pages](#-1-pages)
  - [🔐 2. Access](#-2-access)
  - [📈 3. Analytics](#-3-analytics)
  - [🔐 4. Run and Env](#-4-run-and-env)
  - [🧪 5. Scripts](#-5-scripts)
  - [🌿 6. Git Flow](#-6-git-flow)
  - [🐳 7. Release and Image](#-7-release-and-image)
  - [📁 8. Layout](#-8-layout)

## 🧭 1. Pages

| Path          | What it will show                                                               | Issue    |
| :------------ | :------------------------------------------------------------------------------ | :------- |
| `/`           | Overview, with a card per page                                                  | shell    |
| `/users/`     | The user directory: wallets, linked Telegram accounts, roles, imported balances | ADMIN-02 |
| `/ledger/`    | The `RewardLedger` audit and the `AdminAuditLog` viewer                         | ADMIN-02 |
| `/energy/`    | The energy sponsorship budget                                                   | ADMIN-02 |
| `/analytics/` | The live globe (`globe.gl`), report tables and the live list                    | ADMIN-01 |
| `/grafana/`   | Grafana panels, served by NGINX on the same host (not part of this export)      | ADMIN-01 |

`src/lib/nav.ts` holds the pages and their issues, so the sidebar, the overview cards and the placeholders stay in step.

## 🔐 2. Access

Cloudflare Zero Trust guards the whole host, and `com-udawg-auth` checks the superadmin role on every API call (ADMIN-01). The export sets `robots: noindex`. The session is the `.udawg.com` `HttpOnly` cookie, read only by the services; every call goes through `apiFetch` in `src/lib/api.ts` with `credentials: "include"`.

## 📈 3. Analytics

The tracker never loads here: the build never sets `NEXT_PUBLIC_ANALYTICS` (ADMIN-03, D19). `/analytics/` loads `globe.gl` after mount, subscribes to live visitor points on `NEXT_PUBLIC_ANALYTICS_WS_URL` (default `wss://admin.udawg.com/analytics/ws`, `ws://localhost:4003/analytics/ws` locally), and fetches aggregated report tables (`topPaths`, `topCountries`, `topEvents`, `dailySeries`, `livePoints`) from `/analytics/reports` on the same origin/port with `credentials: "include"`. Overview verifies superadmin RBAC against `api.udawg.com` and offers an embedded `/grafana/` panel view.

## 🔐 4. Run and Env

```bash
npm run setup   # install, hooks, and the real .envs/ files
npm run dev     # http://localhost:3000
```

The env files live in `.envs/`. The committed `*.sample` files document every variable (`PORT`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_AUTH_URL`, `NEXT_PUBLIC_ANALYTICS_WS_URL`, `NEXT_PUBLIC_ANALYTICS`, `NPM_DIST_TAG`). `npm run env:init` creates the gitignored real files from them, and `npm run env:check` checks the layout. `next.config.ts` and `nextjs:dev` load them with Node's built-in `process.loadEnvFile`. `NEXT_PUBLIC_*` values are public by design: they are inlined into the export. See `com-udawg-infra` `manuals/LOCAL-DEV-GUIDE.md` §3.

## 🧪 5. Scripts

Every command runs through `npm run` or a `.devenv` script.

| Script                                     | What it does                                                                                                            |
| :----------------------------------------- | :---------------------------------------------------------------------------------------------------------------------- |
| `npm run nextjs:dev`                       | Dev server with hot reload on `PORT` from `.envs/` (3000 locally, the admin port in D23; `-- --port <n>` overrides it). |
| `npm run nextjs:build`                     | Static export into `out/`. Fails if `out/index.html` is missing.                                                        |
| `npm run nextjs:start`                     | Serves `out/` on `http://localhost:3000` the way NGINX does, prefetch files included.                                   |
| `npm run nextjs:typegen`                   | Writes the route, page and layout types into `.next/types` without a full build.                                        |
| `npm run nextjs:info`                      | Prints the system and Next.js versions a Next.js bug report asks for.                                                   |
| `npm run dev` / `build` / `start` / `lint` | The `create-next-app` names for `nextjs:dev`, `nextjs:build`, `nextjs:start`, `eslint:lint`.                            |
| `npm run check`                            | `tsc:typecheck`, `prettier:check`, `eslint:lint`, `layout:check`, `env:check`, `vitest:run`, then `nextjs:build`.       |
| `npm run env:init`                         | Creates the missing real `.envs/` files from the samples (`prepare` runs it).                                           |
| `npm run env:check`                        | Checks the `.envs/` samples and any real files; part of `npm run check`.                                                |
| `npm run npm:deps:add -- <spec>`           | Adds or upgrades a dependency and its lockfile entry (`-- --save-dev <spec>` for tooling).                              |
| `npm run npm:deps:outdated`                | Lists dependencies that are behind; `-- --strict` fails when any are.                                                   |
| `npm run npm:deps:update`                  | Moves dependencies to the newest version in their major.                                                                |
| `npm run npm:deps:remove -- <name>`        | Removes a dependency and its lockfile entry.                                                                            |
| `npm run docker:assets:build`              | Builds the `assets` image as `<package name>:local` (`-- --analytics`, `-- --tag <ref>`).                               |
| `npm run docker:assets:verify`             | Copies `/out` out of the image and checks `index.html`, `404.html`, `_next/` and the three page folders.                |
| `npm run docker:assets:push -- --tag <r>`  | Pushes the image to its registry, and `:latest` with `--latest`. Log in first.                                          |
| `npm run git:develop:publish`              | First push of `develop` to `origin` on a new repo. Skips when it already exists.                                        |
| `npm run gh:project:status -- <n> <col>`   | Moves issue `<n>` to a column on the UpDawg Platform board. `gf:*:start` does this by itself.                           |
| `npm run gh:pr:checks -- <n> --watch`      | Waits for a pull request's checks and fails if one fails.                                                               |
| `npm run gh:pr:edit` / `gh:comment:create` | Edits a pull request (title, body, assignee) or posts a comment.                                                        |
| `npm run gh:run:watch -- <workflow> <ref>` | Waits for the newest run of a workflow on a branch or tag and fails if it fails.                                        |
| `npm run gf:release:backmerge`             | After a release, PR from `main` into `develop`, checks, merge commit (`-- --no-merge` to stop).                         |
| `npm run clean:out` / `npm run clean:next` | Removes `out/` or `.next/`.                                                                                             |

## 🌿 6. Git Flow

`main` holds released versions and `develop` holds the next one. Work starts from an issue, runs on a `feature/<issue>-<slug>` branch, and lands in `develop` through a pull request merged with a merge commit. A release branch bumps the version with Changesets, merges into `main`, and is tagged `v<version>`.

```mermaid
%%{init: {"theme": "base", "themeVariables": {"git0": "#2563eb", "git1": "#16a34a", "git2": "#ea580c", "git3": "#9333ea", "gitBranchLabel0": "#ffffff", "gitBranchLabel1": "#ffffff", "gitBranchLabel2": "#ffffff", "gitBranchLabel3": "#ffffff"}}}%%
gitGraph
    commit id: "Initial commit"
    branch develop
    checkout develop
    branch feature/5-docs
    checkout feature/5-docs
    commit id: "feat: ..."
    checkout develop
    merge feature/5-docs id: "Merge PR"
    branch release/0.1.0
    checkout release/0.1.0
    commit id: "changeset:version"
    checkout main
    merge release/0.1.0 tag: "v0.1.0"
    checkout develop
    merge main id: "gf:release:backmerge"
```

```bash
npm run gf:feature:start -- <issue>-<slug>             # branch off develop, card to In Progress
npm run changeset:add                                  # skip only for docs and chores
npm run check                                          # the same gate as CI
npm run gf:feature:publish -- --body-file .git/pr-body.md
npm run gf:feature:finish -- --allow-unapproved --pr <n> --merge
npm run gf:release:start -- <x.y.z>                    # then npm run changeset:version
npm run gf:release:publish
npm run gf:release:finish -- --allow-unapproved --pr <n> --merge
npm run git:tag:version -- --push                      # on main: starts release.yml
npm run gh:run:watch -- release.yml v<x.y.z>
npm run gf:release:backmerge                           # PR main → develop, merge commit
```

`gf:release:finish` merges the release into `main` and deletes the release branch, but does not touch `develop`. `gf:release:backmerge` opens a pull request from `main` into `develop` (or reuses the open one), waits for its checks, and merges it with a merge commit, so `develop` carries the version and the CHANGELOG entry. Pull request checks use `npm run gh:pr:checks -- <n> --watch`, and `gh:pr:edit` and `gh:comment:create` change a PR or post a comment without a raw `gh` command.

Publishing takes the PR title and assignees from the linked issue when the body has no `#` heading.

## 🐳 7. Release and Image

`ci.yml` runs `npm run check` on every pull request and on pushes to `main` and `develop`. A `v*` tag runs `release.yml`: `npm run check`, `docker:assets:build`, `docker:assets:verify`, and `docker:assets:push` to `ghcr.io/udawgorg/com-udawg-admin:<tag>` and `:latest`, then the GitHub Release. The image is `FROM scratch` with only `/out`, which NGINX serves from a read-only volume on `com-udawg-edge-vps-1`.

## 📁 8. Layout

```text
src/
├── app/
│   ├── layout.tsx                  # sidebar, metadata (noindex), no tracker
│   ├── page.tsx                    # overview + AdminAccessCard (RBAC + /grafana/ embed)
│   ├── users/ ledger/ energy/      # ADMIN-02 console views
│   ├── analytics/                  # ADMIN-01 AnalyticsDashboard (globe.gl + reports + live list)
│   └── globals.css                 # light and dark from the system setting
├── components/                     # sidebar, admin access, analytics dashboard, ADMIN-02 views
└── lib/
    ├── nav.ts                      # pages and their issues
    ├── admin-api.ts                # /v1/admin/* + Prometheus energy proxy client
    ├── analytics-client.ts         # /analytics/reports & /analytics/ws parser
    ├── amount.ts                   # bigint format for sun and UDAWG base units
    └── api.ts · api-error.ts       # apiFetch for api.udawg.com (credentials: "include")
tests/unit/                     # vitest for src/lib
tests/devenv/                   # vitest for .devenv helpers and the env loader
.envs/*.sample                  # documented env samples (real files are gitignored)
```
