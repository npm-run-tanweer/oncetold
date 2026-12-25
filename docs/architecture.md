# Oncetold: architecture

*25 December 2026, updated when Stage 1 was built. Facts about other companies' products were checked on that date.*

This document explains how the parts fit together and why. [features.md](features.md) says what the product does, and defines words such as space, fact and connection. [system-design.md](system-design.md) has the detail a builder needs.

## In short

One online service holds the facts. Claude, ChatGPT, Gemini and Grok reach it through their own connector feature. Claude Code and Codex do too, and they also load a project's summary whenever a session starts. People see and manage everything on a website.

The assistants do the thinking and our service does the remembering. Each assistant sends short, finished facts, and we check, store and return them. No AI model runs on our side, and no conversation ever reaches us.

```
 Claude   ChatGPT   Gemini   Grok   other AI tools   Claude Code   Codex
    |        |         |       |          |               |          |
    +--------+---------+-------+----------+---------------+----------+
                                   |
           Connector: reads and saves, using the person's sign-in.
           Add-on (Claude Code and Codex only): loads one summary
           when a session starts, using a read-only key.
                                   |
                                   v
 +-----------------------------------------------------------------------+
 |  Our service                                                          |
 |                                                                       |
 |    Connector          Summary address     Sign-in     Website         |
 |    ---------------------------------------------------------------    |
 |    Rules: spaces, projects, facts, summaries, search, secrets         |
 +-----------------------------------------------------------------------+
                                   |
                                   v
           One MongoDB database with scoped access checks
```

## What the design has to respect

**From the product owner:** the product is for other people, alone or in teams. Facts are shared inside a space and never across spaces. It uses connectors plus an add-on for Claude Code and Codex, with no browser extension. It is original, so nothing is taken from or connected to another memory product.

**From the AI companies:**

- In the chat apps, the assistant decides when to use a connector. No way was found for a connector to force it.
- [Claude's connector rules](https://claude.com/docs/connectors/building/review-criteria) and [ChatGPT's plugin rules](https://developers.openai.com/apps-sdk/app-submission-guidelines) limit what we may collect. ChatGPT's rule out full chat histories, passwords, payment card data, health data and government ID numbers.
- A tool's description may say what the tool is for and when it helps. It may not tell the assistant how to behave beyond that.
- A connector needs a public web address and a standard sign-in (OAuth). ChatGPT's directory doesn't accept fixed keys.
- Once we are in OpenAI's directory, [publishing a change to our address or sign-in](https://developers.openai.com/plugins/deploy/submission) makes everyone connected through it sign in again.
- OpenAI's directory [doesn't yet accept plugins](https://developers.openai.com/plugins/deploy/submission) that run something when a session starts.
- MCP, the open standard behind connectors, [changed in July 2026](https://blog.modelcontextprotocol.io/posts/2026-07-28/). Some assistants still use the older version, so we support both.

## Approaches considered

| Approach | For | Against |
|---|---|---|
| 1. Connectors only | The least to build. Works wherever an assistant's app supports connectors | Every assistant decides for itself when to check, even in coding tools |
| **2. Connectors plus an add-on for Claude Code and Codex (picked)** | Everything in 1. In the two coding tools the summary always loads | One more small thing to build, install and maintain |
| 3. Connectors plus a browser extension | On a computer, the summary can be put into the message box on all four websites | Doesn't work in phone apps and can break whenever a site changes. As we read them, the [OpenAI](https://openai.com/policies/terms-of-use/) and [Anthropic](https://www.anthropic.com/legal/consumer-terms) terms don't allow reading chats off the page automatically, so it could load context but not save it |

The product owner picked the second on 25 December 2026, as this document recommended. Connectors are the only official way to both read and save in all four assistants, and the add-on makes loading certain where the tools allow it. The extension solves half of the problem and needs the most upkeep.

Three other ideas were dropped early:

- **Our own chat app.** People would have to leave the assistants they already use.
- **An app that keeps everything on the person's computer.** Assistants on the web and on phones couldn't reach it.
- **The assistants' own import features.** They are filled in by hand, so the copies go out of date.

## The parts

| Part | What it does | What it never does |
|---|---|---|
| Connector | Speaks MCP, offers five tools and passes each call to the rules | Remember anything between requests |
| Summary address | Returns one project's summary as text, for the add-on | Save anything |
| Sign-in | Signs people in, shows the page where they pick an assistant's spaces, issues and cancels access | Decide what a request may open |
| Website | Shows people their facts and lets them change, move, undo and delete them | Skip the rules |
| Rules | One set of functions used by the connector, the summary address and the website | Treat one assistant differently from another |
| Database | Stores everything, and enforces access, uniqueness and complete deletion | Trust the rest of the service |
| Terminal tool | The command `oncetold`. It reads and saves through the connector, and starts Claude Code and Codex with a summary | Read the person's code or chats |

Everything except the terminal tool is a single program. The only other thing to run is the database.

## How it flows

**A fact saved in ChatGPT and read in Claude**

1. The person tells ChatGPT that the launch has moved to 12 April. ChatGPT has already read the project's summary, so it knows the id of the old fact.
2. ChatGPT asks the person to confirm, then sends us the new fact and the id of the one it replaces.
3. The connector checks the sign-in and finds the connection it belongs to.
4. The rules refuse secrets and text that is too long, and look for repeats and look-alikes.
5. In one step, the database stores the new fact, moves the old one to history and records the activity. Either all of that happens or none of it.
6. ChatGPT hears "saved".
7. When Claude next asks about the project, the summary is put together from the current facts, so it says 12 April.

**Connecting an assistant**

1. The person pastes our address into the assistant's connector settings, and the assistant sends them to our sign-in page.
2. They sign in, see the assistant's name and web address, and pick its spaces, with "read" or "read and save" for each.
3. We store that choice as a connection and give the assistant access tied to it.
4. Every later request is checked against the stored connection, so a change on the website applies from the next request.

**Starting a coding session**

1. Claude Code or Codex starts in a folder and runs our script.
2. The script looks for the link file in that folder and the folders above it. If there is none, it does nothing.
3. It asks our service for that project's summary, using the read-only key, and waits three seconds at most.
4. The tool adds the summary to the session. From then on, the assistant reads and saves through the connector like any other.

## Decisions and reasons

The product owner gave the go-ahead to build on 25 December 2026. Each decision says when to look at it again.

### 1. Assistants send finished facts, never conversations

The assistant has just followed the whole chat, so it is in the best position to say what was decided. We need no AI model of our own. Saving is quick, there is no AI bill, and the only AI companies that see a person's facts are the ones they connected. It also keeps us within the directories' rules on collecting conversations.

*The cost:* the quality of facts depends on each assistant. Clear tool descriptions, five fixed kinds, the look-alike check and the person's own review keep that in hand.

*Revisit when* the tests show that many facts are badly written.

### 2. Summaries are put together when they are asked for

A stored summary can go out of date. One built from the current facts at that moment can't. Every line is a saved fact with its date and source, so nothing is made up. In a throwaway test with 20,000 facts in one project, finding the newest ones took about 60 milliseconds.

*The cost:* a summary reads like a list rather than a written report.

*Revisit when* people find the lists hard to use.

### 3. New facts replace old ones, and history is kept

Without this, an assistant would find two launch dates and have to guess. Each line of a summary carries a short id, so an assistant can say which fact it is replacing. When it doesn't say, the look-alike check points out the likely one. Undo works because the old fact is still there.

### 4. Every request works in one space

The project named in a request decides the space. If the name fits two projects, the assistant gets the choices back instead of a guess.

*The limit:* an assistant that may open two spaces can still read both in one chat, one request at a time. After that both are in the chat, and we can't take them back. Someone who needs a hard wall, for example between two clients, gives an assistant only one of the spaces.

### 5. Access is checked twice

An assistant never tells us who it is or what it may open. Both come from the stored connection. `DatabaseGateway.runAs` resolves the allowed space ids on every request and every repository filters strictly against them; connections also cannot delete facts or rewrite fact text. One mistake in a caller shouldn't be enough to leak or lose anything.

The tests try to read, save, move and delete across spaces, against MongoDB (`mongodb-memory-server`), on every run.

### 6. One database, and search by words

There is no separate search engine, queue, cache or AI search index to run. Search finds words in any language, including different endings and small misspellings, but not meaning: "deadline" won't find "Launch is on 12 April". Two things make up for that. An assistant can send up to five wordings at once, and it can read every current fact in a project.

*Revisit when* the search test misses more than one question in ten. Search by meaning can be added in the same database, but it would send facts through an AI model, so it is a privacy decision too.

### 7. Five tools that rarely change

A short list is easier for an assistant to choose from, and every change to a tool's wording means testing all the assistants again. So the tools are settled in Stages 0 and 1, before we apply to the directories. Our address and sign-in have to be settled by then too, because changing those later makes people sign in again.

### 8. One program, in TypeScript

The [official MCP library for TypeScript](https://ts.sdk.modelcontextprotocol.io/v2/) serves both versions of the standard from one server and keeps nothing between requests. The service, the website and the add-on's script can share code. Go or Rust would also be possible, but their MCP libraries haven't been checked for this.

### 9. Sign-in runs inside our service, using an existing library

The page where people pick an assistant's spaces is part of signing in, so that page has to be ours. Three options were checked:

| Option | Result |
|---|---|
| [Better Auth](https://www.better-auth.com/docs/plugins/oauth-provider) (open source, MIT) | **Picked.** Supports every sign-in standard we need, lets us use our own page and keeps its data in our database |
| [node-oidc-provider](https://github.com/panva/node-oidc-provider) (open source, MIT) | The fallback. It marks one standard we need, client ID metadata documents, as experimental |
| [WorkOS AuthKit](https://workos.com/docs/authkit/mcp) (paid service) | Shows its own approval page, so spaces couldn't be picked there |

Its documentation doesn't say whether Better Auth can tie each sign-in to our connection record, including two sign-ins from the same assistant by the same person. It can, and our tests check that on every run.

### 10. The add-on has its own read-only key

The script can't borrow the connector's sign-in. Claude Code [skips connector calls](https://code.claude.com/docs/en/hooks) while a session is launching, and [Codex warns](https://learn.chatgpt.com/docs/hooks) that the connector may not be ready yet. So the script calls our service directly, with a key that can only read summaries from the spaces the person picked. If the key leaks, that is all it can do, and it can be switched off on the website.

*The cost:* one extra paste during setup.

### 11. The terminal is one more assistant

The command `oncetold` signs in the way Claude does and calls the same five tools. So it needs no address, right or rule of its own: the person picks its spaces, sees what it saved and can disconnect it. It is one package with the add-on, because both run on the person's computer and share the link file. It uses only what comes with Node, so there is nothing else to trust or update.

*The cost:* its answers are the ones written for assistants, with a few sentences reworded for people.

## Security and privacy

| What could go wrong | What limits it |
|---|---|
| Facts leak between spaces or people | Access is checked twice, and leak tests run on every change |
| Someone steals an assistant's access | It lasts an hour, is renewed only for that connection, and stops at once when the person disconnects |
| A web page or file tricks an assistant into saving something false, which then reaches every other assistant | Facts are handed out as dated notes with their source, marked as information and not instructions. Every save is visible, and everything one assistant saved can be undone together. An assistant that browses the web can be given read-only access |
| Passwords or card numbers get saved | They are refused before anything is stored |
| A fake app asks for access | The sign-in page shows the app's web address as well as its name, and warns when we don't recognise it |
| Someone breaks into our systems | Connections and disks are encrypted. Signing keys are stored encrypted and change every 60 days. Sessions can be ended at once. The hosting still has to add alerts for unusual sign-ins, and limit and log staff access to live data |
| We lose data | A standby copy takes over, and backups are kept for 30 days and test-restored |

Three things we can't promise, and should tell people plainly:

- Once an assistant has read a fact, it is in that chat and under that company's policies. Deleting it from Oncetold doesn't remove it there.
- Our service can read the facts it stores.
- An assistant can still misread or ignore a fact.

## When something fails

| What fails | What people see |
|---|---|
| Our service or database is down | Assistants hear that Oncetold isn't available and that nothing was saved. Chats go on |
| A save is interrupted | Nothing is half saved. Sending it again is safe, because an exact repeat is stored once |
| Two assistants change the same fact at the same moment | Both new facts are kept and listed as look-alikes, for the person to pick one |
| The add-on can't load a summary | The person sees one line that says so, and the session starts within three seconds |
| Emailed sign-in codes don't arrive | Google sign-in still works |

## Where it runs

It starts in one region near the first users: two copies of the service behind a load balancer, and a managed MongoDB replica set (e.g. Atlas) with continuous backups. A separate staging copy, with its own address and database, lets us try changes with real assistants first.

## Ready for teams

Stage 1 already records who saved each fact, keeps facts about a person apart from project facts, and decides access in one database function. Stage 2 adds a table of members and changes that function. This was tried in the same throwaway database: a member could see the project's facts but not the owner's personal ones, and a viewer couldn't delete.

## Risks

| Risk | What we do about it |
|---|---|
| Assistants don't check often enough by themselves | Stage 0 measures it before the launch. The pasted line, clear tool descriptions and Claude's [setting for loading connectors in every chat](https://claude.com/docs/connectors/getting-started) help. If it is still too low, the browser extension comes back to the product owner as a decision |
| People on personal ChatGPT plans can't connect | We apply to the directory as soon as Stage 1 is stable. Until then they use "Copy summary" |
| Gemini connectors stay limited to the US | "Copy summary" first, then the Google Drive file listed under "Later" in features.md |
| An AI company changes its connector rules | The connector is separate from the rules, so a change there doesn't touch the rest |
| One place now holds a lot about a person | We store little, refuse secrets, delete completely and show every access |

## Picked while building

- **One Next.js program** holds the website, the API, the connector and the sign-in. Its server side is a Hono application made of modules, one per subject. Each module has its own routes, controllers, services, repository, model, domain rules and types.
- **Libraries on the server:** Zod checks every input, and the official `mongodb` driver writes the queries (with `src/database/ensure-indexes.ts` managing unique and partial indexes).
- **Name:** Oncetold. It was only looked up on the web, not checked legally.
- **Look:** a dark, violet-black terminal look with a light version, flat, with thin type. Violet is the only accent, and other colours say which assistant a fact came from. Geist is the typeface, with its pixel style for the main title and its mono style for code and small labels. It uses Tailwind CSS, shadcn's parts rewritten without shadows, Recharts, Rune Icons and morphicons. The public pages also use GSAP, Motion and Lenis.
- **Runtime:** Bun runs the scripts, the tests and the service. The terminal tool runs on Node, because the people who use it have that.
- **Tests:** Vitest against an isolated in-memory MongoDB (`mongodb-memory-server`), and Playwright in a real browser.

Still open: the hosting, email and monitoring services. They have to meet "Where it runs" and the limits in system-design.md.
