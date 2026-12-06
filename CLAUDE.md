# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

`code-connect` is a pnpm workspace monorepo (`pnpm-workspace.yaml` → `apps/*`) containing two independent frontend apps that do not share code:

- `apps/react-app` — React 19 + Vite 8 + TypeScript 7 SPA, linted with **oxlint** (`.oxlintrc.json`).
- `apps/next-app` — Next.js 16 (App Router, `src/app/`) + React 19 + Tailwind CSS 4, linted with **ESLint** (`eslint-config-next`). Path alias `@/*` → `./src/*`.

`react-app` has Tailwind CSS 4 (via `@tailwindcss/vite`, theme tokens in `src/index.css`), React Router, and Vitest + Testing Library (jsdom, setup in `src/test/setup.ts`). `next-app` is still close to its scaffolded template and has no test framework yet.

## Commands

Run from the repo root (use pnpm; the version is pinned in `packageManager`):

```bash
pnpm install
pnpm dev              # both apps in parallel
pnpm dev:react        # Vite dev server
pnpm dev:next         # Next dev server (http://localhost:3000)
pnpm build            # build all apps (react: tsc -b && vite build)
pnpm build:react | pnpm build:next
pnpm lint             # oxlint in react-app, eslint in next-app
pnpm test             # tests in every app that has a test script
pnpm react test       # Vitest in watch mode (add --run for a single pass)
pnpm react test --run src/components/organisms/LoginForm/LoginForm.test.tsx   # single test file
```

Run any script inside one app through the filter shortcuts: `pnpm react <script>` / `pnpm next <script>` (e.g. `pnpm react preview`, `pnpm next start`).

`pnpm-workspace.yaml` sets `allowBuilds` to `false` for `sharp` and `unrs-resolver`, so their install scripts do not run.

## Next.js app specifics

`apps/next-app/AGENTS.md` (generated and re-added by `next dev`) warns that this Next.js version has breaking changes relative to training data: before writing Next.js code, read the relevant guide in `apps/next-app/node_modules/next/dist/docs/` and heed deprecation notices. Follow any upgrade reminders the Next CLI emits during `next dev` / `next build` (the `experimental.agentUpgrade` workflow), unless the user declines upgrades. Don't strip that block from `AGENTS.md`; it is re-generated.

`next.config.ts` enables `cacheComponents` and `partialPrefetching`, and wires Tailwind through Turbopack (`@tailwindcss/turbopack` loader on `*.css`) instead of a PostCSS config. Layouts use the global `LayoutProps<"/">` type helper.

## Conventions

### Frontend (`react-app` and `next-app`)

- **Atomic Design:** organize components as atoms → molecules → organisms → templates → pages. Lower levels never import from higher ones (an atom must not import a molecule). In `next-app`, routes in `src/app/` act as the pages layer and compose templates/organisms.
- **Styling:** Tailwind CSS only; avoid ad-hoc CSS files and inline styles. `next-app` has Tailwind 4 wired through Turbopack; `react-app` through `@tailwindcss/vite`, with the design tokens (`ink`, `surface`, `accent`, `field`, `offwhite`, `muted`, `decor`, `danger`, font `Prompt`) defined in `@theme` in `src/index.css`.
- **Tests are mandatory:** every component must ship with a test covering its essential usage (renders with its main props, key interactions, main variants/states). A component without a test is not done.
  - `react-app` uses Vitest + Testing Library; tests live next to the component (`Component/Component.test.tsx`). `next-app` has no test runner yet: set one up before adding components there and add a `test` script.
- **react-app layout:** `src/components/{atoms,molecules,organisms,templates}/<Name>/{Name.tsx,Name.test.tsx,index.ts}`, pages in `src/pages/`, routes in `src/routes/AppRoutes.tsx`, API access in `src/services/` (only pages import services; components receive callbacks). Auth screens share `AuthTemplate` (banner + content slot).

### Backend

- There is no backend in the repo yet. When one is added, its HTTP API must follow REST principles: resource-oriented nouns in URLs (not verbs), correct HTTP methods and semantics (safe/idempotent `GET`, idempotent `PUT`/`DELETE`, `POST` for creation), accurate status codes (`201` + `Location` on create, `204` on empty success, `4xx` vs `5xx` used correctly), stateless requests, consistent representations/content negotiation, and proper use of collections/sub-resources, pagination, and filtering via query params.

### Git

- Use [Conventional Commits](https://www.conventionalcommits.org/) in both projects: `<type>(<optional scope>): <description>`, with types such as `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`. Use the app name as scope when relevant (e.g. `feat(next-app): add header organism`). Mark breaking changes with `!` or a `BREAKING CHANGE:` footer.
