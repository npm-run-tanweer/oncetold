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
> Repo state: Stage 1 Tasks 1–13 complete; migrated from SQL to MongoDB with Brevo email support and obsidian-and-ember `Instrument Serif` design system. Built and tested on Windows.

## What this project is

Oncetold is a single-service shared fact store for AI assistants (Claude, ChatGPT, Gemini, Grok, Claude Code, Codex, and any MCP client).

- **Core model:** Users organize work into isolated **spaces** (default: `Personal`) containing **projects** (name, description, up to 5 nicknames) and short **facts** (max 500 Unicode code points; kinds: `background`, `status`, `decision`, `open_item`, `preference`). Facts belong to either a project or the person (`about_person`, allowed kinds: `background` and `preference` only).
- **No AI, no chats:** Assistants distill and send finished facts. No AI model runs on the server, full conversations are never accepted or stored, and fact text/search queries/emails/tokens/keys are never logged.
- **Two access paths:**
  1. **MCP connector** (`POST /mcp`) using OAuth 2.1 + PKCE for reading and saving.
  2. **Read-only summary endpoint** (`GET /v1/projects/:projectId/summary`) using `otk_` keys, called by the Node add-on on `SessionStart` in Claude Code and Codex.
- **Terminal tool:** the `oncetold` command in `add-on/` is an OAuth client of the MCP connector (`login`, `show`, `find`, `tell`, `done`, `new`, `link`, `codex`).

## Tech stack

- **Runtime / package manager:** Bun `>=1.4` (`bun@1.4.0`), TypeScript `6.0.3` (strict + `noUncheckedIndexedAccess` + `noImplicitOverride`).
- **Web framework:** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`.
- **Server inside Next.js:** Hono `5.0.5` mounted from thin Next.js route handlers.
- **Database:** MongoDB (`mongodb` `8.0.0`, `mongodb-memory-server` in tests), automatic index creation via `src/database/ensure-indexes.ts`, pure TS trigram similarity (`src/common/text/trigram-similarity.ts`).
- **Auth & MCP:** Better Auth `1.7.32` with `mongodbAdapter`, `@better-auth/oauth-provider` `1.7.32`, `@better-auth/cimd` `1.7.32`, `jose` `6.3.1`, `@modelcontextprotocol/server` `2.6.0`.
- **Validation & security:** Zod `4.6.7`, `@secretlint/core` `15.1.0`, Brevo HTTP API (`BREVO_API_KEY`) + `nodemailer` `11.1.0` SMTP fallback.
- **UI:** Tailwind CSS `4.3.5`, `tw-animate-css`, `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `geist`, `Instrument Serif`, `recharts`, `runeicons-react`, `morphicons`, `lucide`, `sonner`, `next-themes`, `@tanstack/react-query`, `gsap`, `@gsap/react`, `motion`, `lenis`.
- **Testing & lint:** Vitest `5.1.2` (in-memory MongoDB via `mongodb-memory-server`), Playwright `1.66.1` + `@axe-core/playwright` (defaults to Edge via `msedge`; override with `BROWSER_CHANNEL`), ESLint `10.17.0` + `eslint-plugin-unicorn`, Prettier `3.10.3`.

## Commands

| Command                           | Purpose                                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `bun run dev`                     | Creates `.env.local` if missing, ensures MongoDB indexes against `MONGODB_URI`, starts Next dev server |
| `bun run setup`                   | Writes `.env.local` with fresh secrets (never overwrites)                                              |
| `bun run build`                   | Builds Next.js app (`bun --bun next build`)                                                            |
| `bun run start`                   | Ensures MongoDB indexes and starts production build (requires HTTPS except `localhost`/`127.0.0.1`)    |
| `bun run check`                   | `typecheck && lint && format:check && test`                                                            |
| `bun run test`                    | Vitest against isolated in-memory MongoDB (`mongodb-memory-server`)                                    |
| `bun run test:end-to-end`         | Playwright E2E against built app (`bun run build` first)                                               |
| `bun run database:migrate`        | Ensures MongoDB indexes exist                                                                          |
| `bun run example you@example.com` | Seeds sample content for an existing local account                                                     |

On local dev without `BREVO_API_KEY`/`EMAIL_SERVER_URL`/`EMAIL_FROM_ADDRESS`, sign-in codes print to the terminal and are written to `.local/emails/`.

## Directory map

- `src/app/` — Next.js pages and thin API delegates (`(website)/`, `(dashboard)/`, `/sign-in`, `/approve`, `/connection-problem`, `/api/[...path]`, `/mcp`, `/v1/[...path]`, `/.well-known/[...path]`, `globals.css`, `layout.tsx`).
- `src/server/` — Composes Hono app (`create-application.ts`, `create-modules.ts`, `get-application.ts`, `answer-request.ts`), HTTP helpers, JSON logger, daily clean-up, 20s uptime heartbeat.
- `src/modules/<name>/` — Domain-modular backend (`accounts`, `activity`, `approvals`, `authentication`, `connections`, `connector`, `facts`, `projects`, `search`, `secrets`, `service-status`, `spaces`, `summaries`, `usage-limits`).
- `src/features/<name>/` — UI by feature (`components/`, `hooks/`, `requests/`, `helpers/`, `content/`, `types/`). Imports **only types** from `src/modules/*`.
- `src/components/` — Shared UI primitives, isometric diagram, assistant particles canvas, page icons, code window, terminal session, copy/date/theme helpers.
- `src/browser/` — Fetch/error wrapper, TanStack Query client, `ServiceDetailsProvider`.
- `src/configuration/` — Single source of truth (`environment.ts`, `limits.ts`, `durations.ts`, `product.ts`, `assistants.ts`, `fact-kinds.ts`, `brand.ts`, `website-pages.ts`, `service-paths.ts`, `public-pages.ts`).
- `src/database/` — MongoDB connection (`create-database.ts`), collection types (`collections.ts`), index setup (`ensure-indexes.ts`), error helpers (`database-errors.ts`), scoped `DatabaseGateway` (`database-gateway.ts`), `access-rules.test.ts`.
- `src/common/` — Shared pure utilities including `text/trigram-similarity.ts` and `text/clean-text.ts`.
- `src/test-support/` — In-memory MongoDB setup (`global-setup.ts`, `test-database.ts`), `test-application.ts`, scripted MCP `test-assistant.ts`, `sample-content.ts`.
- `add-on/` — Zero-dependency Node package `oncetold` (terminal CLI + Claude Code plugin + Codex hook setup).
- `scripts/` — Dev/prod startup, `.env.local` generator, MongoDB index setup, example data seeder.
- `end-to-end-tests/` — Playwright journey, keyboard, and page/accessibility tests.
- `docs/` — [features.md](docs/features.md), [architecture.md](docs/architecture.md), [system-design.md](docs/system-design.md), [build-progress.md](docs/build-progress.md), [plans/2026-12-25-stage-1.md](docs/plans/2026-12-25-stage-1.md).

## Architecture & invariants

### Database & access control

- Single MongoDB database configured via `MONGODB_URI` (and optional `MONGODB_DATABASE`).
- Collections: `spaces`, `projects`, `project_names`, `connections`, `connection_spaces`, `facts`, `look_alikes`, `activity`, `uptime_minutes`, `counters`, plus Better Auth collections (`user`, `session`, `account`, `verification`, `jwks`, `oauthClient`, `oauthResource`, `oauthClientResource`, `oauthRefreshToken`, `oauthAccessToken`, `oauthConsent`, `oauthClientAssertion`).
- **Random short IDs** (`src/common/identifiers.ts`): `s_`, `p_`, `f_`, `c_` + 8 chars from digits/lowercase excluding `0, 1, i, l, o`.
- **Scoped access control:** Every query goes through `DatabaseGateway.runAs(identity, work)`, exposing `getPersonId()`, `getAllowedSpaceIds(saving)`, `getConnectionId()`, `getTimeZone()`, `lock(keys)`, and `nextSequence(name)`. Every repository filters strictly by allowed spaces and refuses connection deletes/body edits.
- **Key indexes** (`src/database/ensure-indexes.ts`): unique `(ownerId, nameLower)` on `spaces`; unique `(spaceId, nameKey)` and partial unique `projectId` (`isMain: true`) on `project_names`; partial unique `(spaceId, subjectKey, bodyKey)` (`endedAt: null`) on `facts`; unique sparse `keyHash` on `connections` (SHA-256 hash of `otk_` keys).
- **Trigram matching:** Pure TS `calculateSimilarity` / `calculateWordSimilarity` in `src/common/text/trigram-similarity.ts`.
- **Text cleaning** (`src/common/text/clean-text.ts`): NFC, collapses whitespace/newlines, strips control/bidi-override/tag chars, preserves ZWJ/ZWNJ (U+200C/D). Length is counted in Unicode code points.

### Auth, email & MCP connector

- `AUTHENTICATION_SECRET` (≥32 random chars) signs Better Auth sessions and JWTs. Stored `otk_` add-on keys are SHA-256 hashed and sign-in OTPs use `storeOTP: "hashed"`.
- Email delivery supports Brevo HTTP API (`BREVO_API_KEY` + `EMAIL_FROM_ADDRESS`) with `nodemailer` SMTP (`EMAIL_SERVER_URL`) fallback; locally without either, codes print to terminal and `.local/emails/`.
- `package.json` `overrides` pin `"@better-auth/core": "1.7.32"` and `"better-call": "1.4.6"` so Vercel/Bun/npm never install duplicate `@better-auth/core` copies.
- OAuth 2.1 + PKCE with CIMD (`@better-auth/cimd`) and DCR; stateless `POST /mcp` serves 5 tools (`get_context`, `search_facts`, `save_facts`, `close_facts`, `create_project`).

## Design & coding rules

- **Theme & typography:** Obsidian-and-ember dark-first theme (`storageKey="oncetold-theme"`, `defaultTheme="dark"`, `enableSystem={false}`), `Instrument Serif` display typography paired with `Geist Sans` & `Geist Mono`, full-screen animated fluted amber hero backdrop with spring-physics hover/parallax, always-expanded floating pill navbar, MacBook-framed dashboard showcase, theme-aware CTA card, multi-column footer, Rare UI-style Rail TOC + `Copy page` on `/docs`, isometric diagrams on `/how-it-works` & interior openings, assistant particle canvas on `NextPage`, and custom theme-aware scrollbar.
- **Naming & formatting:** Full descriptive names (`unicorn/name-replacements`, `id-length >= 2`), kebab-case filenames, `no-console` in `src/`, strict module/UI import boundaries, inline type imports, Prettier `printWidth: 60` + Tailwind plugin. Note `.prettierignore` does **not** ignore `AGENTS.md`.
- **Auth route UX:** `Get started` links to `/sign-in?intent=start` (_"Create your account"_) while `Sign in` links to `/sign-in` (_"Sign in"_).

## Gotchas & open items

- **Docs vs code discrepancy on sign-in code limits:** `docs/system-design.md` says 5 tries and 5 codes per email, while actual code uses `SIGN_IN_CODE_ATTEMPTS = 3` (`src/configuration/durations.ts`) and `signInCodesPerVisitor: 5`, `signInCodesPerEmail: 10`, `signInCodeTries: 10` (`src/configuration/limits.ts`). Treat `src/configuration/` as authoritative.
- **Better Auth upgrades:** Always verify `src/modules/approvals/approvals.test.ts` — it guards undocumented Better Auth `1.7.32` behavior (`referenceId` preservation across refresh, multi-approval isolation, missing `resource` renewal).
- **Rate limits & proxy:** `UsageLimitsService` and `DatabaseGateway` locks live in process memory (approximate across multiple instances); rely on MongoDB unique indexes for cross-instance invariants and replace `x-forwarded-for` at the proxy.
