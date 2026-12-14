# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

`code-connect` is a pnpm workspace monorepo (`pnpm-workspace.yaml` → `apps/*`) containing two independent frontend apps and one API, which do not share code:

- `apps/react-app` — React 19 + Vite 8 + TypeScript 7 SPA, linted with **oxlint** (`.oxlintrc.json`).
- `apps/next-app` — Next.js 16 (App Router, `src/app/`) + React 19 + Tailwind CSS 4, linted with **ESLint** (`eslint-config-next`). Path alias `@/*` → `./src/*`.
- `apps/api` — NestJS 12 REST API (auth with JWT, posts with full-text search, likes and comments, Swagger, Postgres via Drizzle ORM), built with SWC, linted with **oxlint**, tested with Vitest. See [Backend](#backend).

`react-app` has Tailwind CSS 4 (via `@tailwindcss/vite`, theme tokens in `src/index.css`), React Router, and Vitest + Testing Library (jsdom, setup in `src/test/setup.ts`). Its `src/services/auth.ts` calls the API through the shared **axios** client in `src/services/http.ts` (base URL, `Authorization: Bearer` from `tokenStore.ts`, failures normalized to `ApiError` with the API's message; tests mock it with `axios-mock-adapter`); the Vite dev/preview server proxies `/api` to `http://localhost:3333` (override with `API_PROXY_TARGET`, or point the app elsewhere with `VITE_API_URL`). Routes: `/feed` (public, default), `/posts/:id` (public), `/publicar` (requires a session) and `/sobre` share the `AppLayout` layout route (side menu, with Login or Sair depending on the session); `/login`, `/cadastro` and `/perfil` stand alone (`/perfil` loads `GET /users/me` and redirects to `/login` without a valid session). After login or sign up the app returns to `location.state.from`, else `/perfil`. Visitors can read; liking, commenting and publishing require login. `pages/shared/useSession` follows `tokenStore`, so the UI reacts to login, logout and a rejected token. `next-app` is still close to its scaffolded template and has no test framework yet.

## Commands

Run from the repo root (use pnpm; the version is pinned in `packageManager`):

```bash
pnpm install
pnpm dev              # all apps in parallel
pnpm dev:react        # Vite dev server
pnpm dev:next         # Next dev server (http://localhost:3000)
pnpm dev:api          # API in watch mode (http://localhost:3333/api, Swagger at /api/docs)
pnpm build            # build all apps (react: tsc -b && vite build; api: nest build)
pnpm build:react | pnpm build:next | pnpm build:api
pnpm lint             # oxlint in react-app and api, eslint in next-app
pnpm test             # tests in every app that has a test script
pnpm test:a11y        # WCAG 2.2 AA checks (Playwright + axe) in react-app
pnpm react test       # Vitest in watch mode (add --run for a single pass)
pnpm react test --run src/components/organisms/LoginForm/LoginForm.test.tsx   # single test file
pnpm api test --run   # API unit + e2e tests (Vitest + supertest); e2e needs Postgres up
pnpm api test:unit --run   # API unit tests only, no database
pnpm api typecheck    # tsc --noEmit (the SWC build does not type-check)
pnpm db:up            # start Postgres (docker-compose.yml, host port 5433) and wait until healthy
pnpm db:down          # stop it; data stays in the postgres-data volume
pnpm db:migrate       # apply apps/api/drizzle migrations to the dev database
pnpm db:seed          # build the API and (re)create the mock users, posts, likes and comments
pnpm api db:generate --name <change>   # generate a SQL migration after editing src/database/schema.ts
pnpm api db:studio    # Drizzle Studio
```

Run any script inside one app through the filter shortcuts: `pnpm react <script>` / `pnpm next <script>` / `pnpm api <script>` (e.g. `pnpm react preview`, `pnpm next start`, `pnpm api start`).

`pnpm-workspace.yaml` sets `allowBuilds` to `false` for `sharp`, `unrs-resolver`, `@scarf/scarf` (swagger-ui telemetry) `@swc/core` and `esbuild` (used by drizzle-kit; both binaries come from optional dependencies), so their install scripts do not run.

## Next.js app specifics

`apps/next-app/AGENTS.md` (generated and re-added by `next dev`) warns that this Next.js version has breaking changes relative to training data: before writing Next.js code, read the relevant guide in `apps/next-app/node_modules/next/dist/docs/` and heed deprecation notices. Follow any upgrade reminders the Next CLI emits during `next dev` / `next build` (the `experimental.agentUpgrade` workflow), unless the user declines upgrades. Don't strip that block from `AGENTS.md`; it is re-generated.

`next.config.ts` enables `cacheComponents` and `partialPrefetching`, and wires Tailwind through Turbopack (`@tailwindcss/turbopack` loader on `*.css`) instead of a PostCSS config. Layouts use the global `LayoutProps<"/">` type helper.

## Conventions

### Frontend (`react-app` and `next-app`)

- **Atomic Design:** organize components as atoms → molecules → organisms → templates → pages. Lower levels never import from higher ones (an atom must not import a molecule). In `next-app`, routes in `src/app/` act as the pages layer and compose templates/organisms.
- **Styling:** Tailwind CSS only; avoid ad-hoc CSS files and inline styles. `next-app` has Tailwind 4 wired through Turbopack; `react-app` through `@tailwindcss/vite`, with the design tokens (color palette and font `Prompt`) defined in `@theme` in `src/index.css`.
- **Design values:** colors, font sizes and dimensions follow [Colors and sizes](#colors-and-sizes).
- **Tests are mandatory:** every component must ship with a test covering its essential usage (renders with its main props, key interactions, main variants/states). A component without a test is not done.
  - `react-app` uses Vitest + Testing Library; tests live next to the component (`Component/Component.test.tsx`). `next-app` has no test runner yet: set one up before adding components there and add a `test` script.
- **Accessibility:** the target is WCAG 2.2 level AA. `react-app/a11y/*.a11y.ts` audits each screen state in a real browser (`axe.a11y.ts` for axe rules, `criteria.a11y.ts` for criteria axe doesn't cover). Add new screens and states to `a11y/scenarios.ts`. First run needs `pnpm react exec playwright install chromium-headless-shell`.
- **react-app layout:** `src/components/{atoms,molecules,organisms,templates}/<Name>/{Name.tsx,Name.test.tsx,index.ts}`, pages in `src/pages/`, routes in `src/routes/AppRoutes.tsx`, API access in `src/services/` (only pages import services; components receive callbacks). Auth screens share `AuthTemplate` (banner + content slot); content screens share `AppTemplate` (menu + main column), wired by `pages/AppLayout`. Images that may be missing use the `PostThumbnail` atom, which falls back to a placeholder.

### Colors and sizes

These apply to both apps. Figma values are the reference, translated to theme and scale tokens. `next-app` has no project palette yet, and its scaffolded `page.tsx` predates these rules.

**Colors**

- Never write hex (or `rgb()`/`hsl()`) values in classes such as `bg-[#171d1f]`. Hex values live only in `@theme` (and inside image/SVG assets).
- Reuse a palette token first. For a new color, add `--color-<name>` to `@theme` with the Figma style name in a comment, and add it to the table below.

| Token | Hex | Figma style | Used for |
| --- | --- | --- | --- |
| `ink` | `#00090e` | Grafite | page background, text typed in inputs |
| `surface` | `#171d1f` | Cinza Escuro | cards, input placeholder |
| `field` | `#888888` | Cinza médio | input background, checkbox border and label |
| `offwhite` | `#e1e1e1` | Offwhite | default text, dividers |
| `accent` | `#81fe88` | Verde destaque | primary button, accent links, focus rings |
| `petrol` | `#132e35` | Verde petróleo | text on the primary button |
| `muted` | `#bcbcbc` | none | caption text |
| `decor` | `#0b1a1f` | none | background decoration |
| `danger` | `#ff8a80` | none | error messages |

**Font sizes**

- Use the closest default Tailwind token. Do not create `--text-*` tokens or use arbitrary sizes such as `text-[15px]`, even when the result differs from Figma by a pixel or two.

| Figma style | Figma size | Class |
| --- | --- | --- |
| Subtitle Large Semibold | 31px | `text-3xl` |
| Subtitle Semibold | 26px | `text-2xl` |
| Paragraph Large | 22px | `text-xl` |
| Paragraph / Paragraph Semibold | 18px | `text-lg` |
| Paragraph Small | 15px | `text-base` |
| Label | 12.5px | `text-xs` |

- Headings and lead text add `leading-normal` to keep Figma's 1.5 line height.
- Prefer the `Heading` and `Text` atoms over repeating size classes.

**Spacing and dimensions**

- Use the spacing scale (1 unit = 4px): `h-90`, not `h-[360px]`; `max-w-250`, not `max-w-[1000px]`.
- Arbitrary values are only for what no token can express, such as grid templates (`grid-cols-[minmax(0,410px)_1fr]`) or percentage offsets (`left-[7%]`).

### Backend

`apps/api` is a NestJS app. Data lives in **Postgres** (`docker-compose.yml` at the repo root, `postgres:18` with the named volume `postgres-data`), accessed through **Drizzle ORM** with the `pg` driver.

- Why Drizzle: schema in plain TypeScript with inferred types, no codegen step or native engine (fits SWC and the `allowBuilds` policy), no decorator-based entities, SQL-like typed queries, versioned SQL migrations via drizzle-kit. Prisma (codegen + own DSL), TypeORM (weak query typing), MikroORM (heavier, decorators), Kysely (query builder only) and Sequelize were considered.
- `src/database/`: `schema.ts` (tables), `database.module.ts` (global; provides the Drizzle client under the `DATABASE` token and closes the pool on shutdown), `database.config.ts` (`DATABASE_URL`, required when `NODE_ENV=production`; dev fallback is the compose database). Repositories inject `@Inject(DATABASE) db: Database`; entity types come from the schema (`typeof users.$inferSelect`).
- Migrations live in `apps/api/drizzle/` and are committed. Never edit the schema without generating a migration. The API does not migrate on start: run `pnpm db:migrate`.
- Unique violations (Postgres `23505`, see `isUniqueViolation`) are translated in the repository into domain errors, and into `409` in the service.

- Endpoints (global prefix `/api`): `POST /users` (sign up, `201` + `Location`), `POST /sessions` (login, `200` with a JWT; no session is stored, so no `Location`), `GET /users/me` (current user, guarded by `JwtAuthGuard`).
- Posts (`src/posts`): `GET /posts?q=&tags=a,b&sort=recent|popular&page=&limit=` → `{ data, meta }`; `GET /posts/:id`; `POST /posts`; `PUT /posts/:id/thumbnail` (multipart field `thumbnail`, PNG/JPG/WebP up to 2 MB, author only); `PUT` / `DELETE /posts/:id/likes/me` (`204`, idempotent); `GET` / `POST /posts/:id/comments` and `GET /posts/:id/comments/:commentId`. Reads are public and use `OptionalJwtAuthGuard` (fills `likedByMe` when there is a valid token). Comments have one level of replies: replying to a reply attaches to the root comment.
- Full-text search: the generated column `posts.search_vector` (Portuguese stemming, plus unaccented `simple` lexemes and the tags) with a GIN index; `src/posts/search.ts` builds a prefix `tsquery` from sanitized terms. `tags` is a `text[]`, stored lowercased; the tag filter requires all of them.
- Uploads are written to `UPLOADS_DIR` (default `apps/api/uploads/`, not committed) and served under `/api/uploads`.
- Seed: `src/database/seed.ts` deletes and recreates the `@codeconnect.dev` users and their content (login `julio@codeconnect.dev` / `codeconnect`), copying the images in `seed/thumbnails/`; a third of the posts has none. It refuses to run in production.
- Layout: one Nest module per resource (`src/users`, `src/auth`), DTOs in `dto/` with `class-validator` rules and `@ApiProperty` docs, shared code in `src/common`. `configureApp()` in `src/app.setup.ts` holds the prefix, global `ValidationPipe` (whitelist + forbid unknown fields) and Swagger; `main.ts` and the e2e tests both use it.
- Swagger UI at `/api/docs`, JSON at `/api/docs-json`. Every route documents its inputs, success response and error responses (`ErrorResponseDto`).
- Auth: passwords hashed with `crypto.scrypt` (`src/common/password.ts`); `JwtModule` is global so any controller can use `@UseGuards(JwtAuthGuard)` and `@CurrentUser()`. Config via env (`.env.example`): `PORT` (3333), `DATABASE_URL`, `JWT_SECRET` (required when `NODE_ENV=production`, dev fallback otherwise), `JWT_EXPIRES_IN` (seconds, default 3600), `UPLOADS_DIR`.
- TypeScript is pinned to 6.x in `apps/api` because `@nestjs/swagger` and the Nest CLI need the TypeScript JS API. Decorator metadata is emitted by SWC, in the build (`nest-cli.json`) and in tests (`unplugin-swc`).
- Tests: Vitest projects in `vitest.config.mts`. `unit`: `*.spec.ts` next to the code, no database (services get `createInMemoryUsersRepository()` from `src/users/testing/`). `e2e`: `test/*.e2e-spec.ts` (HTTP flows and repository tests) against the `code_connect_test` database of the compose Postgres (created by `docker/postgres/init/`; override with `TEST_DATABASE_URL`); `globalSetup` applies the migrations, each test clears its tables, files run one at a time. Error messages are in Portuguese, since the frontend shows them to the user.
- The HTTP API must follow REST principles: resource-oriented nouns in URLs (not verbs), correct HTTP methods and semantics (safe/idempotent `GET`, idempotent `PUT`/`DELETE`, `POST` for creation), accurate status codes (`201` + `Location` on create, `204` on empty success, `4xx` vs `5xx` used correctly), stateless requests, consistent representations/content negotiation, and proper use of collections/sub-resources, pagination, and filtering via query params.

### Git

- Use [Conventional Commits](https://www.conventionalcommits.org/) in both projects: `<type>(<optional scope>): <description>`, with types such as `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`. Use the app name as scope when relevant (e.g. `feat(next-app): add header organism`). Mark breaking changes with `!` or a `BREAKING CHANGE:` footer.
