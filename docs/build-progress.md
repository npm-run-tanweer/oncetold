# Build progress

The one record of what is finished. Plan: [plans/2026-12-25-stage-1.md](plans/2026-12-25-stage-1.md).

**To pick up after a break:** read the plan's "Global constraints", then continue with the first task below that isn't ticked. Run `bun run check` first to see where things stand. What comes after these tasks is in section 11 of [system-design.md](system-design.md).

- [x] Task 1: Project, tools and database
- [x] Task 2: Spaces and projects
- [x] Task 3: Fact text and secrets
- [x] Task 4: Facts, look-alikes, search and summaries
- [x] Task 5: Activity, connections and accounts
- [x] Task 6: Sign-in and approval
- [x] Task 7: The connector and the summary address
- [x] Task 8: Add-on
- [x] Task 9: Look of the product
- [x] Task 10: Landing page
- [x] Task 11: Dashboard
- [x] Task 12: Checks from start to finish
- [x] Task 13: Setup guide and tidy-up

Added after the plan, on the product owner's feedback:

- [x] Public pages for developers: docs, API reference, CLI, MCP, status and trust
- [x] The terminal tool `oncetold`, in `add-on/`
- [x] The dark violet look, the geometric logo and docs that people can try things in

## Notes

- Tests start and stop their own Postgres. `bun run test:database` keeps it running, so that each run starts faster, and `bun run test:database stop` ends it.
- `bun run dev` works from nothing: it writes `.env.local`, starts Postgres in `.local/`, creates the tables and opens the site.
- The scripted assistant for tests is `src/test-support/test-assistant.ts`. It uses the official client library.
- Look-alikes live in the facts module. The browser sends an import to `/api/facts` in tens, so there is no imports module.
- Real programs were tried by hand once: Claude Code 2.1.346 and Codex 0.177.4 on Windows, and the finished build behind HTTPS with real email sending. Section 10 of the system design says what that covered.
- Nothing is committed, pushed or published. The project isn't a Git repository.
