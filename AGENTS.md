<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Oncetold Project Guide

> Working name: **Oncetold** (`src/configuration/product.ts`).
> Repo state: Stage 1 Tasks 1–13 are marked complete in [docs/build-progress.md](docs/build-progress.md). This folder is not a Git repository and has been built and tested on Windows.

## What this project is

Oncetold is a single-service shared fact store for AI assistants (Claude, ChatGPT, Gemini, Grok, Claude Code, Codex, and any MCP client).

- **Core model:** Users organize work into isolated **spaces** (default: `Personal`) containing **projects** (name, description, up to 5 nicknames) and short **facts** (max 500 Unicode code points; kinds: `background`, `status`, `decision`, `open_item`, `preference`). Facts belong to either a project or the person (`about_person`, allowed kinds: `background` and `preference` only).
- **No AI, no chats:** Assistants distill and send finished facts. No AI model runs on the server, full conversations are never accepted or stored, and fact text/search queries/emails/tokens/keys are never logged.
- **Two access paths:**
  1. **MCP connector** (`POST /mcp`) using OAuth 2.1 + PKCE for reading and saving.
  2. **Read-only summary endpoint** (`GET /v1/projects/:projectId/summary`) using `otk_` keys, called by the Node add-on on `SessionStart` in Claude Code and Codex.
- **Terminal tool:** the `oncetold` command in `add-on/` is an OAuth client of the MCP connector (`login`, `show`, `find`, `tell`, `done`, `new`, `link`, `codex`).
- **Stage 2 (teams):** Not built yet. Schema and RLS are designed to extend via a `space_members` table and updated `content.allowed_spaces(boolean)`.

## Tech stack

- **Runtime / package manager:** Bun `>=1.4` (`bun@1.4.0`), TypeScript `6.0.3` (strict + `noUncheckedIndexedAccess` + `noImplicitOverride`).
- **Web framework:** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`.
- **Server inside Next.js:** Hono `5.0.5` mounted from thin Next.js route handlers.
- **Database:** Postgres 17+ (UTF-8 locale required; `embedded-postgres` 18 used locally and in tests), `pg` `8.23.1`, Kysely `0.29.10`, `pg_trgm` extension.
- **Auth & MCP:** Better Auth `1.7.32`, `@better-auth/oauth-provider` `1.7.32`, `@better-auth/cimd` `1.7.32`, `jose` `6.3.1`, `@modelcontextprotocol/server` `2.6.0`.
- **Validation & security:** Zod `4.6.7`, `@secretlint/core` `15.1.0`, `nodemailer` `11.1.0`.
- **UI:** Tailwind CSS `4.3.5`, `tw-animate-css`, `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `geist`, `recharts`, `runeicons-react`, `morphicons`, `lucide`, `sonner`, `next-themes`, `@tanstack/react-query`, `gsap`, `@gsap/react`, `motion`, `lenis`.
- **Testing & lint:** Vitest `5.1.2` (real Postgres), Playwright `1.66.1` + `@axe-core/playwright` (defaults to Edge via `msedge`; override with `BROWSER_CHANNEL`), ESLint `10.17.0` + `eslint-plugin-unicorn`, Prettier `3.10.3`.

## Commands

| Command                           | Purpose                                                                                                         |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `bun run dev`                     | Creates `.env.local` if missing, starts embedded Postgres in `.local/`, runs migrations, starts Next dev server |
| `bun run setup`                   | Writes `.env.local` with fresh secrets (never overwrites)                                                       |
| `bun run build`                   | Builds Next.js app (`bun --bun next build`)                                                                     |
| `bun run start`                   | Runs migrations and starts production build (requires HTTPS except `localhost`/`127.0.0.1`)                     |
| `bun run check`                   | `typecheck && lint && format:check && test`                                                                     |
| `bun run test`                    | Vitest against real Postgres (starts/stops its own instance unless kept warm)                                   |
| `bun run test:database`           | Keeps test Postgres running between test runs (`stop` to end)                                                   |
| `bun run test:end-to-end`         | Playwright E2E against built app (`bun run build` first)                                                        |
| `bun run database:migrate`        | Runs SQL migrations only                                                                                        |
| `bun run example you@example.com` | Seeds sample content for an existing local account                                                              |

On local dev without `EMAIL_SERVER_URL`/`EMAIL_FROM_ADDRESS`, sign-in codes print to the terminal and are written to `.local/emails/`.

## Directory map

- `src/app/` — Next.js pages and thin API delegates:
  - `(website)/` — public pages (`/`, `/how-it-works`, `/assistants`, `/assistants/[assistantKey]`, `/docs/*`, `/trust`, `/status`).
  - `(dashboard)/` — auth-gated pages (`/home`, `/projects/[projectId]`, `/about-you`, `/search`, `/connections`, `/connections/[assistantKey]`, `/import`, `/activity`, `/settings`).
  - Top-level: `/sign-in`, `/approve`, `/connection-problem`, `/api/[...path]`, `/mcp`, `/v1/[...path]`, `/.well-known/[...path]`, `/sharing-images/[fileName]`, `sitemap.ts`, `robots.ts`, `manifest.ts`, `globals.css`.
- `src/server/` — Composes Hono app (`create-application.ts`, `create-modules.ts`, `get-application.ts`, `answer-request.ts`), HTTP helpers (`http/`), JSON logger (`logging/write-log.ts`), background tasks (`start-daily-clean-up.ts`, `start-recording-uptime.ts`).
- `src/modules/<name>/` — Domain-modular backend (`accounts`, `activity`, `approvals`, `authentication`, `connections`, `connector`, `facts`, `projects`, `search`, `secrets`, `service-status`, `spaces`, `summaries`, `usage-limits`). Standard subfolders: `controllers/`, `domain/`, `helpers/`, `model/`, `repository/`, `routes/`, `schemas/`, `services/`, `types/`, plus `<name>.module.ts` and tests.
- `src/features/<name>/` — UI by feature (`components/`, `hooks/`, `requests/`, `helpers/`, `content/`, `types/`). Imports **only types** from `src/modules/*`.
- `src/components/` — Shared UI primitives (`user-interface/`, flat shadcn-style), assistant logos/dots, copy helpers, dates, shapes, theme, icons, GSAP setup.
- `src/browser/` — Fetch/error wrapper (`send-request.ts`), TanStack Query client, `ServiceDetailsProvider`.
- `src/configuration/` — Single source of truth: `environment.ts`, `limits.ts`, `durations.ts`, `product.ts`, `assistants.ts`, `fact-kinds.ts`, `brand.ts`, `website-pages.ts`, `service-paths.ts`, `public-pages.ts`.
- `src/database/` — `DatabaseGateway`, `RequestIdentity`, Kysely schema types, migration runner, error helpers, DB tests.
- `src/common/` — Shared pure utilities (`ApplicationError`, `identifiers`, `checked-text`, `choices`, `source-labels`, `text/` cleaning/splitting/comparison keys, `calendar-days`, `format-dates`).
- `src/test-support/` — Embedded Postgres setup, `test-application.ts`, scripted MCP `test-assistant.ts`, sample content.
- `database/migrations/` — Numbered SQL files (the sole source of truth for schema and RLS): `0001_sign_in.sql`, `0002_content.sql`, `0003_access_rules.sql`, `0004_uptime.sql`.
- `add-on/` — Zero-dependency Node package `oncetold`: the terminal tool (`terminal/`), the Claude Code plugin (`claude-code/`), the Codex setup (`codex/`) and tests.
- `scripts/` — Dev/prod startup, `.env.local` generator, local/test Postgres lifecycle, migrations, example data seeder.
- `end-to-end-tests/` — Playwright journey, keyboard, and page/accessibility tests.
- `docs/` — [features.md](docs/features.md), [architecture.md](docs/architecture.md), [system-design.md](docs/system-design.md), [build-progress.md](docs/build-progress.md), [plans/2026-12-25-stage-1.md](docs/plans/2026-12-25-stage-1.md).

## Architecture & invariants

### Database, roles & row-level security

- Two schemas: `auth` (Better Auth tables + `time_zone` on `auth."user"`) and `content` (`spaces`, `projects`, `project_names`, `connections`, `connection_spaces`, `facts`, `look_alikes`, `activity`, `uptime_minutes`).
- **Random short IDs** (`src/common/identifiers.ts`): `s_`, `p_`, `f_`, `c_` + 8 chars from digits/lowercase excluding `0, 1, i, l, o`.
- **Database roles** (least privilege):
  - `sign_in` — Better Auth pool only (`search_path=auth`, no access to `content`).
  - `connector` — MCP connector & `/v1/.../summary`. Cannot delete facts or rewrite `body`; can only insert and update ending/pin columns.
  - `website` — Logged-in web API.
  - Owner URL — Migrations only; never used at runtime.
- **Double access check:** Every query goes through `DatabaseGateway.runAs(identity, work)`, which opens a transaction and runs `set_config('app.person_id', ..., true)` / `set_config('app.connection_id', ..., true)`. RLS calls `content.allowed_spaces(saving boolean)` on every table.
- **Key DB constraints:**
  - `facts_no_repeats`: unique `(space_id, coalesce(project_id, about_person), body_key) where ended_at is null`.
  - `(project_id is null) <> (about_person is null)`; personal facts only allow `background` or `preference`.
  - Composite FK `(project_id, space_id)` cascades space moves (`on update cascade on delete cascade`).
  - `replaced_by` uses `on delete cascade` — deleting a fact removes its earlier versions, so **undo must restore earlier versions before deleting the new fact**.
  - Merged projects keep their row with `merged_into` set so old IDs (e.g. in `.oncetold` files) still resolve.

### Server wiring & background jobs

- `src/server/get-application.ts` caches services and app on `globalThis` (resets `oncetoldApplication` in dev while keeping DB pools).
- `src/instrumentation.ts` starts daily clean-up (`remove_old_records` + expired auth records) and 20-second uptime heartbeats (`record_uptime`).
- Website API (`/api/*`) enforces `csrf({ origin: environment.applicationUrl })`, `requirePerson`, and `256 KB` body limit (`16 KB` on `/api/authentication/*`).
- Only paths in `OPEN_PATHS` (`src/modules/authentication/domain/authentication.constants.ts`) are exposed from Better Auth. Consent is deliberately excluded and handled by `/api/approvals`.
- `src/server/logging/write-log.ts` emits one JSON line per event. Never log fact text, queries, project names, emails, tokens, or keys.

### OAuth, approvals & MCP connector

- OAuth 2.1 + PKCE with CIMD (`@better-auth/cimd`, profile `mcp-2026-07-28`) and DCR. Scopes: `context` and `offline_access`.
- **Single-request approval:** `ApprovalsService.approve` connects/updates the `connections` row and calls `oauth2Consent` inside `ApprovalContext.runWithConnection(connectionId, ...)` so two tabs can't swap space selections.
- `customAccessTokenClaims` puts `connection_id` in the JWT. `AccessTokensService` verifies signature (with JWKS reload on rotation), issuer, audience, expiry, and live `connections` row matching `client_id`.
- `identifyApplication` recognizes Claude, ChatGPT, Gemini, and Grok by redirect host (not self-declared name); unknown apps get warned on `/approve`.
- **Add-on keys:** `otk_` + 32 random bytes (base64url), shown once, stored as SHA-256 hash, always read-only, expire after 90 days unused.
- **MCP (`POST /mcp`, stateless, no sessions):** Serves all 5 tools to every connection (read-only connections get a clear refusal on writes rather than hiding tools):
  - `get_context` (`readOnlyHint`, `anthropic/alwaysLoad: true`)
  - `search_facts` (`readOnlyHint`)
  - `save_facts` (`destructiveHint`, `idempotentHint`, `anthropic/alwaysLoad: true`)
  - `close_facts` (`destructiveHint`, `idempotentHint`)
  - `create_project` (`destructiveHint: false`, `idempotentHint`)
- Tool outcomes: `ok`, `refused`, `needs_choice` return `isError: false` so the assistant can act on them; only unexpected server failures or invalid schemas return `isError: true`.

### Key domain rules

- **Project resolution** (`src/modules/projects/services/projects.service.ts`, `name-matching.ts`): Normalizes NFKC + lowercase + collapsed spaces. Exact ID (following `merged_into`) → exact name/nickname → on **read** only, a unique trigram similarity `>= 0.7` with matching numbers (`"Website 2025"` ≠ `"Website 2026"`). Saves never guess. `create_project` flags similar existing names `>= 0.5` unless `even_if_similar` is true.
- **Text cleaning** (`src/common/text/clean-text.ts`): NFC, collapses whitespace/newlines, strips control/bidi-override/tag chars, preserves ZWJ/ZWNJ (U+200C/D). Length is counted in Unicode code points to match Postgres `char_length`.
- **Secrets** (`src/modules/secrets/`): Runs before storing or logging across facts and all names/nicknames/descriptions/labels. Checks password phrases, Luhn payment cards, ID numbers (India Aadhaar w/ Verhoeff, India PAN, US SSN, passport), custom access keys, and `@secretlint/core` `presetRecommend`.
- **Saving** (`FactSavingService`): Checks read-only access → resolves place → advisory-locks space (`pg_advisory_xact_lock`) → enforces `factsPerSpace` → cleans/checks each fact independently → inserts with `on conflict do nothing` → handles `replaces` (rivals create a look-alike pair if already replaced by another fact) → records up to 3 look-alikes (`similarity >= 0.32`, facts in the same call are excluded) → logs activity row → commits.
- **Editing:** If only `kind`, casing, or trailing period change (`bodyKey` unchanged), updates in place; otherwise inserts a new version and replaces the old. Concurrent replacement returns `409 conflict` with `newerFact` details.
- **Summaries:** Built on demand (never cached). Heading limits: Status 5, Decision 20, Open item 10, Preference 10, Background 10 (pinned first, then newest; max 9,500 chars total, dropping oldest unpinned from longest section if over).
- **Search:** Splits queries & facts with `Intl.Segmenter` (works for Hindi, Japanese, Chinese, Thai, etc.), matches exact words or `word_similarity >= 0.5` against `body_key`, ranks by distinct matched terms → exact count → pinned → recency.
- **Look-alikes:** Stored in `content.look_alikes`; live in the `facts` module. Imports are sent from the browser to `/api/facts` in batches of 10 (no separate imports module).

### Add-on (`add-on/`)

- Uses only Node 20.12+ built-ins. The terminal tool keeps its sign-in in `~/.oncetold/sign-in.json` and removes control characters from everything it prints.
- Walks up from hook stdin `cwd` looking for `.oncetold` containing a valid `p_` project ID.
- Enforces HTTPS unless host is `localhost`/`127.0.0.1`/`[::1]`, `redirect: "error"`, 3s `AbortSignal.timeout`.
- Claude Code reads `CLAUDE_PLUGIN_OPTION_KEY`; Codex reads `~/.codex/oncetold/key` (mode `0o600`) and configures `~/.codex/hooks.json` atomically with `additionalContextLimit: 8000`.
- Until both `ADD_ON_PACKAGE` and `ADD_ON_MARKETPLACE` are set on a public host, `readEnvironment()` sets `addOn = null` so setup guides omit unpublished package names. Locally, pages show the planned names from `product.ts` (`npx oncetold`, `oncetold/oncetold`), never a folder on this computer.

## Coding & design rules (enforced by ESLint/Prettier)

- **Flat design, zero shadows, zero gradients:** No `shadow-*`, `drop-shadow-*`, `text-shadow-*`, `inset-shadow-*`, `bg-gradient-*`, `bg-linear-*`, `bg-radial-*`, `bg-conic-*`, `<linearGradient>`, `<radialGradient>`, `<feDropShadow>`. Dark violet-black terminal look with a light version (`globals.css`); dark is the default. Violet (`--accent`) is the only accent, and other flat color only identifies assistant source (`--assistant-*`). Regular font weight everywhere: no `font-medium`, `font-semibold` or `font-bold`.
- **Naming:** Full, descriptive names only — `unicorn/name-replacements` forbids abbreviations (framework names like `props`, `ref`, `params`, `searchParams`, `env`, `dev`, `src`, `args` are allowlisted; `id`, `app`, `application`, `configuration` are preferred in full form). `id-length` requires `>= 2` chars (except `_`). Filenames must be `kebab-case` (except `[param]` route folders).
- **Module boundaries:**
  - Only a module itself may import `@/modules/*/repository/*`.
  - `src/browser/**`, `src/components/**`, and `src/features/**` may only import `types/` from `src/modules/*`.
  - Modules wire to each other only through `*.module.ts`.
- **Other rules:** `no-console` in `src/` (allowed in `scripts/` and `add-on/`), inline type imports, helper functions in separate files, no hard-coded config/limits/copy (use `src/configuration/*` and feature `content/` files), plain English UI text, WCAG 2.2 AA, respect `prefers-reduced-motion`.
- **Formatting:** Prettier `printWidth: 60` with `prettier-plugin-tailwindcss` (`combineClassNames`, `cva`). Note `.prettierignore` does **not** ignore `AGENTS.md`.
- **Security headers:** CSP (`frame-ancestors 'none'`), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy: same-origin`, HSTS in `next.config.ts`.

## Gotchas & open items

- **Docs vs code discrepancy on sign-in code limits:** `docs/system-design.md` says 5 tries and 5 codes per email, while actual code uses `SIGN_IN_CODE_ATTEMPTS = 3` (`src/configuration/durations.ts`) and `signInCodesPerVisitor: 5`, `signInCodesPerEmail: 10`, `signInCodeTries: 10` (`src/configuration/limits.ts`). Treat `src/configuration/` as authoritative.
- **Better Auth upgrades:** Always verify `src/modules/approvals/approvals.test.ts` — it guards undocumented Better Auth `1.7.32` behavior (`referenceId` preservation across refresh, multi-approval isolation, missing `resource` renewal).
- **Rate limits & proxy:** `UsageLimitsService` stores windows in process memory (approximate across multiple instances) and relies on the reverse proxy replacing (not appending) `x-forwarded-for`.
- **No external accounts / deployment yet:** Remaining items before launch include Stage 0 testing against real Claude/ChatGPT/Gemini/Grok accounts, reviewer password sign-in (not built yet), publishing the `add-on` package/repo, macOS/Linux & screen-reader testing, legal pages, final name/hosting/email/monitoring selection, and Stage 2 team sharing.

# Oncetold Project Guide

> Working name: **Oncetold** (`src/configuration/product.ts`).
> Repo state: Stage 1 Tasks 1–13 are marked complete in [docs/build-progress.md](docs/build-progress.md). This folder is not a Git repository and has been built and tested on Windows.

## What this project is

Oncetold is a single-service shared fact store for AI assistants (Claude, ChatGPT, Gemini, Grok, Claude Code, Codex, and any MCP client).

- **Core model:** Users organize work into isolated **spaces** (default: `Personal`) containing **projects** (name, description, up to 5 nicknames) and short **facts** (max 500 Unicode code points; kinds: `background`, `status`, `decision`, `open_item`, `preference`). Facts belong to either a project or the person (`about_person`, allowed kinds: `background` and `preference` only).
- **No AI, no chats:** Assistants distill and send finished facts. No AI model runs on the server, full conversations are never accepted or stored, and fact text/search queries/emails/tokens/keys are never logged.
- **Two access paths:**
  1. **MCP connector** (`POST /mcp`) using OAuth 2.1 + PKCE for reading and saving.
  2. **Read-only summary endpoint** (`GET /v1/projects/:projectId/summary`) using `otk_` keys, called by the Node add-on on `SessionStart` in Claude Code and Codex.
- **Terminal tool:** the `oncetold` command in `add-on/` is an OAuth client of the MCP connector (`login`, `show`, `find`, `tell`, `done`, `new`, `link`, `codex`).
- **Stage 2 (teams):** Not built yet. Schema and RLS are designed to extend via a `space_members` table and updated `content.allowed_spaces(boolean)`.

## Tech stack

- **Runtime / package manager:** Bun `>=1.4` (`bun@1.4.0`), TypeScript `6.0.3` (strict + `noUncheckedIndexedAccess` + `noImplicitOverride`).
- **Web framework:** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`.
- **Server inside Next.js:** Hono `5.0.5` mounted from thin Next.js route handlers.
- **Database:** Postgres 17+ (UTF-8 locale required; `embedded-postgres` 18 used locally and in tests), `pg` `8.23.1`, Kysely `0.29.10`, `pg_trgm` extension.
- **Auth & MCP:** Better Auth `1.7.32`, `@better-auth/oauth-provider` `1.7.32`, `@better-auth/cimd` `1.7.32`, `jose` `6.3.1`, `@modelcontextprotocol/server` `2.6.0`.
- **Validation & security:** Zod `4.6.7`, `@secretlint/core` `15.1.0`, `nodemailer` `11.1.0`.
- **UI:** Tailwind CSS `4.3.5`, `tw-animate-css`, `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `geist`, `recharts`, `runeicons-react`, `morphicons`, `lucide`, `sonner`, `next-themes`, `@tanstack/react-query`, `gsap`, `@gsap/react`, `motion`, `lenis`.
- **Testing & lint:** Vitest `5.1.2` (real Postgres), Playwright `1.66.1` + `@axe-core/playwright` (defaults to Edge via `msedge`; override with `BROWSER_CHANNEL`), ESLint `10.17.0` + `eslint-plugin-unicorn`, Prettier `3.10.3`.

## Commands

| Command                           | Purpose                                                                                                         |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `bun run dev`                     | Creates `.env.local` if missing, starts embedded Postgres in `.local/`, runs migrations, starts Next dev server |
| `bun run setup`                   | Writes `.env.local` with fresh secrets (never overwrites)                                                       |
| `bun run build`                   | Builds Next.js app (`bun --bun next build`)                                                                     |
| `bun run start`                   | Runs migrations and starts production build (requires HTTPS except `localhost`/`127.0.0.1`)                     |
| `bun run check`                   | `typecheck && lint && format:check && test`                                                                     |
| `bun run test`                    | Vitest against real Postgres (starts/stops its own instance unless kept warm)                                   |
| `bun run test:database`           | Keeps test Postgres running between test runs (`stop` to end)                                                   |
| `bun run test:end-to-end`         | Playwright E2E against built app (`bun run build` first)                                                        |
| `bun run database:migrate`        | Runs SQL migrations only                                                                                        |
| `bun run example you@example.com` | Seeds sample content for an existing local account                                                              |

On local dev without `EMAIL_SERVER_URL`/`EMAIL_FROM_ADDRESS`, sign-in codes print to the terminal and are written to `.local/emails/`.

## Directory map

- `src/app/` — Next.js pages and thin API delegates:
  - `(website)/` — public pages (`/`, `/how-it-works`, `/assistants`, `/assistants/[assistantKey]`, `/docs/*`, `/trust`, `/status`).
  - `(dashboard)/` — auth-gated pages (`/home`, `/projects/[projectId]`, `/about-you`, `/search`, `/connections`, `/connections/[assistantKey]`, `/import`, `/activity`, `/settings`).
  - Top-level: `/sign-in`, `/approve`, `/connection-problem`, `/api/[...path]`, `/mcp`, `/v1/[...path]`, `/.well-known/[...path]`, `/sharing-images/[fileName]`, `sitemap.ts`, `robots.ts`, `manifest.ts`, `globals.css`.
- `src/server/` — Composes Hono app (`create-application.ts`, `create-modules.ts`, `get-application.ts`, `answer-request.ts`), HTTP helpers (`http/`), JSON logger (`logging/write-log.ts`), background tasks (`start-daily-clean-up.ts`, `start-recording-uptime.ts`).
- `src/modules/<name>/` — Domain-modular backend (`accounts`, `activity`, `approvals`, `authentication`, `connections`, `connector`, `facts`, `projects`, `search`, `secrets`, `service-status`, `spaces`, `summaries`, `usage-limits`). Standard subfolders: `controllers/`, `domain/`, `helpers/`, `model/`, `repository/`, `routes/`, `schemas/`, `services/`, `types/`, plus `<name>.module.ts` and tests.
- `src/features/<name>/` — UI by feature (`components/`, `hooks/`, `requests/`, `helpers/`, `content/`, `types/`). Imports **only types** from `src/modules/*`.
- `src/components/` — Shared UI primitives (`user-interface/`, flat shadcn-style), assistant logos/dots, copy helpers, dates, shapes, theme, icons, GSAP setup.
- `src/browser/` — Fetch/error wrapper (`send-request.ts`), TanStack Query client, `ServiceDetailsProvider`.
- `src/configuration/` — Single source of truth: `environment.ts`, `limits.ts`, `durations.ts`, `product.ts`, `assistants.ts`, `fact-kinds.ts`, `brand.ts`, `website-pages.ts`, `service-paths.ts`, `public-pages.ts`.
- `src/database/` — `DatabaseGateway`, `RequestIdentity`, Kysely schema types, migration runner, error helpers, DB tests.
- `src/common/` — Shared pure utilities (`ApplicationError`, `identifiers`, `checked-text`, `choices`, `source-labels`, `text/` cleaning/splitting/comparison keys, `calendar-days`, `format-dates`).
- `src/test-support/` — Embedded Postgres setup, `test-application.ts`, scripted MCP `test-assistant.ts`, sample content.
- `database/migrations/` — Numbered SQL files (the sole source of truth for schema and RLS): `0001_sign_in.sql`, `0002_content.sql`, `0003_access_rules.sql`, `0004_uptime.sql`.
- `add-on/` — Zero-dependency Node package `oncetold`: the terminal tool (`terminal/`), the Claude Code plugin (`claude-code/`), the Codex setup (`codex/`) and tests.
- `scripts/` — Dev/prod startup, `.env.local` generator, local/test Postgres lifecycle, migrations, example data seeder.
- `end-to-end-tests/` — Playwright journey, keyboard, and page/accessibility tests.
- `docs/` — [features.md](docs/features.md), [architecture.md](docs/architecture.md), [system-design.md](docs/system-design.md), [build-progress.md](docs/build-progress.md), [plans/2026-12-25-stage-1.md](docs/plans/2026-12-25-stage-1.md).

## Architecture & invariants

### Database, roles & row-level security

- Two schemas: `auth` (Better Auth tables + `time_zone` on `auth."user"`) and `content` (`spaces`, `projects`, `project_names`, `connections`, `connection_spaces`, `facts`, `look_alikes`, `activity`, `uptime_minutes`).
- **Random short IDs** (`src/common/identifiers.ts`): `s_`, `p_`, `f_`, `c_` + 8 chars from digits/lowercase excluding `0, 1, i, l, o`.
- **Database roles** (least privilege):
  - `sign_in` — Better Auth pool only (`search_path=auth`, no access to `content`).
  - `connector` — MCP connector & `/v1/.../summary`. Cannot delete facts or rewrite `body`; can only insert and update ending/pin columns.
  - `website` — Logged-in web API.
  - Owner URL — Migrations only; never used at runtime.
- **Double access check:** Every query goes through `DatabaseGateway.runAs(identity, work)`, which opens a transaction and runs `set_config('app.person_id', ..., true)` / `set_config('app.connection_id', ..., true)`. RLS calls `content.allowed_spaces(saving boolean)` on every table.
- **Key DB constraints:**
  - `facts_no_repeats`: unique `(space_id, coalesce(project_id, about_person), body_key) where ended_at is null`.
  - `(project_id is null) <> (about_person is null)`; personal facts only allow `background` or `preference`.
  - Composite FK `(project_id, space_id)` cascades space moves (`on update cascade on delete cascade`).
  - `replaced_by` uses `on delete cascade` — deleting a fact removes its earlier versions, so **undo must restore earlier versions before deleting the new fact**.
  - Merged projects keep their row with `merged_into` set so old IDs (e.g. in `.oncetold` files) still resolve.

### Server wiring & background jobs

- `src/server/get-application.ts` caches services and app on `globalThis` (resets `oncetoldApplication` in dev while keeping DB pools).
- `src/instrumentation.ts` starts daily clean-up (`remove_old_records` + expired auth records) and 20-second uptime heartbeats (`record_uptime`).
- Website API (`/api/*`) enforces `csrf({ origin: environment.applicationUrl })`, `requirePerson`, and `256 KB` body limit (`16 KB` on `/api/authentication/*`).
- Only paths in `OPEN_PATHS` (`src/modules/authentication/domain/authentication.constants.ts`) are exposed from Better Auth. Consent is deliberately excluded and handled by `/api/approvals`.
- `src/server/logging/write-log.ts` emits one JSON line per event. Never log fact text, queries, project names, emails, tokens, or keys.

### OAuth, approvals & MCP connector

- OAuth 2.1 + PKCE with CIMD (`@better-auth/cimd`, profile `mcp-2026-07-28`) and DCR. Scopes: `context` and `offline_access`.
- **Single-request approval:** `ApprovalsService.approve` connects/updates the `connections` row and calls `oauth2Consent` inside `ApprovalContext.runWithConnection(connectionId, ...)` so two tabs can't swap space selections.
- `customAccessTokenClaims` puts `connection_id` in the JWT. `AccessTokensService` verifies signature (with JWKS reload on rotation), issuer, audience, expiry, and live `connections` row matching `client_id`.
- `identifyApplication` recognizes Claude, ChatGPT, Gemini, and Grok by redirect host (not self-declared name); unknown apps get warned on `/approve`.
- **Add-on keys:** `otk_` + 32 random bytes (base64url), shown once, stored as SHA-256 hash, always read-only, expire after 90 days unused.
- **MCP (`POST /mcp`, stateless, no sessions):** Serves all 5 tools to every connection (read-only connections get a clear refusal on writes rather than hiding tools):
  - `get_context` (`readOnlyHint`, `anthropic/alwaysLoad: true`)
  - `search_facts` (`readOnlyHint`)
  - `save_facts` (`destructiveHint`, `idempotentHint`, `anthropic/alwaysLoad: true`)
  - `close_facts` (`destructiveHint`, `idempotentHint`)
  - `create_project` (`destructiveHint: false`, `idempotentHint`)
- Tool outcomes: `ok`, `refused`, `needs_choice` return `isError: false` so the assistant can act on them; only unexpected server failures or invalid schemas return `isError: true`.

### Key domain rules

- **Project resolution** (`src/modules/projects/services/projects.service.ts`, `name-matching.ts`): Normalizes NFKC + lowercase + collapsed spaces. Exact ID (following `merged_into`) → exact name/nickname → on **read** only, a unique trigram similarity `>= 0.7` with matching numbers (`"Website 2025"` ≠ `"Website 2026"`). Saves never guess. `create_project` flags similar existing names `>= 0.5` unless `even_if_similar` is true.
- **Text cleaning** (`src/common/text/clean-text.ts`): NFC, collapses whitespace/newlines, strips control/bidi-override/tag chars, preserves ZWJ/ZWNJ (U+200C/D). Length is counted in Unicode code points to match Postgres `char_length`.
- **Secrets** (`src/modules/secrets/`): Runs before storing or logging across facts and all names/nicknames/descriptions/labels. Checks password phrases, Luhn payment cards, ID numbers (India Aadhaar w/ Verhoeff, India PAN, US SSN, passport), custom access keys, and `@secretlint/core` `presetRecommend`.
- **Saving** (`FactSavingService`): Checks read-only access → resolves place → advisory-locks space (`pg_advisory_xact_lock`) → enforces `factsPerSpace` → cleans/checks each fact independently → inserts with `on conflict do nothing` → handles `replaces` (rivals create a look-alike pair if already replaced by another fact) → records up to 3 look-alikes (`similarity >= 0.32`, facts in the same call are excluded) → logs activity row → commits.
- **Editing:** If only `kind`, casing, or trailing period change (`bodyKey` unchanged), updates in place; otherwise inserts a new version and replaces the old. Concurrent replacement returns `409 conflict` with `newerFact` details.
- **Summaries:** Built on demand (never cached). Heading limits: Status 5, Decision 20, Open item 10, Preference 10, Background 10 (pinned first, then newest; max 9,500 chars total, dropping oldest unpinned from longest section if over).
- **Search:** Splits queries & facts with `Intl.Segmenter` (works for Hindi, Japanese, Chinese, Thai, etc.), matches exact words or `word_similarity >= 0.5` against `body_key`, ranks by distinct matched terms → exact count → pinned → recency.
- **Look-alikes:** Stored in `content.look_alikes`; live in the `facts` module. Imports are sent from the browser to `/api/facts` in batches of 10 (no separate imports module).

### Add-on (`add-on/`)

- Uses only Node 20.12+ built-ins. The terminal tool keeps its sign-in in `~/.oncetold/sign-in.json` and removes control characters from everything it prints.
- Walks up from hook stdin `cwd` looking for `.oncetold` containing a valid `p_` project ID.
- Enforces HTTPS unless host is `localhost`/`127.0.0.1`/`[::1]`, `redirect: "error"`, 3s `AbortSignal.timeout`.
- Claude Code reads `CLAUDE_PLUGIN_OPTION_KEY`; Codex reads `~/.codex/oncetold/key` (mode `0o600`) and configures `~/.codex/hooks.json` atomically with `additionalContextLimit: 8000`.
- Until both `ADD_ON_PACKAGE` and `ADD_ON_MARKETPLACE` are set on a public host, `readEnvironment()` sets `addOn = null` so setup guides omit unpublished package names. Locally, pages show the planned names from `product.ts` (`npx oncetold`, `oncetold/oncetold`), never a folder on this computer.

## Coding & design rules (enforced by ESLint/Prettier)

- **Flat design, zero shadows, zero gradients:** No `shadow-*`, `drop-shadow-*`, `text-shadow-*`, `inset-shadow-*`, `bg-gradient-*`, `bg-linear-*`, `bg-radial-*`, `bg-conic-*`, `<linearGradient>`, `<radialGradient>`, `<feDropShadow>`. Dark violet-black terminal look with a light version (`globals.css`); dark is the default. Violet (`--accent`) is the only accent, and other flat color only identifies assistant source (`--assistant-*`). Regular font weight everywhere: no `font-medium`, `font-semibold` or `font-bold`.
- **Naming:** Full, descriptive names only — `unicorn/name-replacements` forbids abbreviations (framework names like `props`, `ref`, `params`, `searchParams`, `env`, `dev`, `src`, `args` are allowlisted; `id`, `app`, `application`, `configuration` are preferred in full form). `id-length` requires `>= 2` chars (except `_`). Filenames must be `kebab-case` (except `[param]` route folders).
- **Module boundaries:**
  - Only a module itself may import `@/modules/*/repository/*`.
  - `src/browser/**`, `src/components/**`, and `src/features/**` may only import `types/` from `src/modules/*`.
  - Modules wire to each other only through `*.module.ts`.
- **Other rules:** `no-console` in `src/` (allowed in `scripts/` and `add-on/`), inline type imports, helper functions in separate files, no hard-coded config/limits/copy (use `src/configuration/*` and feature `content/` files), plain English UI text, WCAG 2.2 AA, respect `prefers-reduced-motion`.
- **Formatting:** Prettier `printWidth: 60` with `prettier-plugin-tailwindcss` (`combineClassNames`, `cva`). Note `.prettierignore` does **not** ignore `AGENTS.md`.
- **Security headers:** CSP (`frame-ancestors 'none'`), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy: same-origin`, HSTS in `next.config.ts`.

## Gotchas & open items

- **Docs vs code discrepancy on sign-in code limits:** `docs/system-design.md` says 5 tries and 5 codes per email, while actual code uses `SIGN_IN_CODE_ATTEMPTS = 3` (`src/configuration/durations.ts`) and `signInCodesPerVisitor: 5`, `signInCodesPerEmail: 10`, `signInCodeTries: 10` (`src/configuration/limits.ts`). Treat `src/configuration/` as authoritative.
- **Better Auth upgrades:** Always verify `src/modules/approvals/approvals.test.ts` — it guards undocumented Better Auth `1.7.32` behavior (`referenceId` preservation across refresh, multi-approval isolation, missing `resource` renewal).
- **Rate limits & proxy:** `UsageLimitsService` stores windows in process memory (approximate across multiple instances) and relies on the reverse proxy replacing (not appending) `x-forwarded-for`.
- **No external accounts / deployment yet:** Remaining items before launch include Stage 0 testing against real Claude/ChatGPT/Gemini/Grok accounts, reviewer password sign-in (not built yet), publishing the `add-on` package/repo, macOS/Linux & screen-reader testing, legal pages, final name/hosting/email/monitoring selection, and Stage 2 team sharing.
