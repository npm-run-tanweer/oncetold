# Oncetold

One shared set of facts for Claude, ChatGPT, Gemini, Grok, Claude Code, Codex and your terminal. Tell one assistant where a project stands, and the others know it too.

You see every fact, where it came from and which assistant read it. You decide what each assistant may open. The service stores facts only, never your chats, and sends nothing to an AI model.

## Try it on your computer

You need [Bun](https://bun.sh) 1.4 or later. In this folder, run:

```sh
bun install
bun run dev
```

Then open <http://localhost:3000>. The first start takes a little longer. It writes your settings to `.env.local` and sets up a Postgres of its own in `.local/`. Ctrl+C stops everything.

**Signing in.** Use any email address. No email is sent on your own computer. The code appears in the terminal, and in a file in `.local/emails/`.

**With something on it.** To see the website filled with a made-up example, sign in once and run this in a second terminal, with the address you used:

```sh
bun run example you@example.com
```

**Starting over.** Stop the program, delete the folder `.local/` and start it again. This deletes every account and fact on your computer.

It was built and tested on Windows. macOS and Linux should work the same way, but nobody has tried them yet.

## Connect your assistants

Open Connections on the website. Each assistant has a guide with the exact steps.

- **Claude Code and Codex** run on your computer, so they work with the local copy straight away.
- **Claude, ChatGPT, Gemini and Grok** reach the service over the internet. They need a copy with a public address.

**To try the chat assistants before you choose a host,** a tunnel such as [ngrok](https://ngrok.com) can give the copy on your computer a public address:

1. Point the tunnel at port 3000. It has to let event streams through, which Cloudflare's quick tunnels don't.
2. In `.env.local`, put the tunnel's address in `APPLICATION_URL`, your own email address in `ALLOWED_SIGN_UP_EMAILS`, and fill in one way to sign in. The [settings](#settings) are explained below.
3. Run `bun run build` and `bun run start`, and open the tunnel's address.

Only the program's side of this has been tried, behind HTTPS on one computer. The assistants' side hasn't.

## Use it from the terminal

The folder [add-on/](add-on/README.md) holds the command `oncetold`. It isn't published yet, so everybody on the team installs it from this folder:

```sh
npm install --global ./add-on
```

Then, with the website running:

```sh
oncetold login
oncetold show
oncetold tell "Launch is on 12 April 2027." --kind decision
```

For a copy that runs somewhere else, sign in with `oncetold login --address https://facts.example.com`. All commands are in [add-on/README.md](add-on/README.md) and on the website under Docs, CLI.

The website already shows the planned names, `npx oncetold` and `oncetold/oncetold`. They aren't claimed yet, so don't run those commands before you have [published the tool](#publish-the-terminal-tool).

## Put it online

1. **A database.** Postgres 17 or later, with a UTF-8 locale such as `en_US.UTF-8`. The owner in `DATABASE_OWNER_URL` has to be allowed to create users and to turn on the extension `pg_trgm`.
2. **The settings** in the table below, as environment variables.
3. **The program:**

   ```sh
   bun install --frozen-lockfile
   bun run build
   bun run start
   ```

   `bun run start` updates the tables first, then runs the website. It listens on port 3000, or on the one in the variable `PORT`.

4. **HTTPS,** from your host or from a proxy in front of the program. The program doesn't start with an address that begins with `http://`, except on your own computer. The proxy has to replace the header `x-forwarded-for` with the visitor's address. If it only adds to that header, all visitors count as one, and a stranger can use up everybody's attempts to sign in.

Keep `ALLOWED_SIGN_UP_EMAILS` filled in until you want everyone to be able to sign up.

### Settings

`bun run dev` writes the first ones for you. [.env.example](.env.example) lists them all.

| Setting                                                                  | Needed                              | What it is                                                                                                              |
| ------------------------------------------------------------------------ | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `APPLICATION_URL`                                                        | Yes                                 | The address people open, for example `https://context.example.com`                                                      |
| `AUTHENTICATION_SECRET`                                                  | Yes                                 | A random text of at least 32 characters. Changing it signs everyone out                                                 |
| `DATABASE_OWNER_URL`                                                     | Yes                                 | Used only to update the tables                                                                                          |
| `DATABASE_WEBSITE_URL`, `DATABASE_CONNECTOR_URL`, `DATABASE_SIGN_IN_URL` | Yes                                 | The three users `website`, `connector` and `sign_in`. The program creates them with the passwords you put here          |
| `LOCAL_DATABASE_FOLDER`                                                  | No                                  | Runs a Postgres in this folder. Leave it empty online                                                                   |
| `EMAIL_SERVER_URL`, `EMAIL_FROM_ADDRESS`                                 | One way to sign in is needed online | Sends the sign-in codes, for example `smtps://user:password@smtp.example.com`                                           |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`                               | One way to sign in is needed online | Shows "Continue with Google". Give Google this redirect address: `<APPLICATION_URL>/api/authentication/callback/google` |
| `ALLOWED_SIGN_UP_EMAILS`                                                 | No                                  | Only these addresses may sign up, separated by commas                                                                   |
| `ADD_ON_PACKAGE`, `ADD_ON_MARKETPLACE`                                   | No                                  | Where people get the terminal tool and the plugin for Claude Code. See below                                            |

## Publish the terminal tool

The tool in [add-on/](add-on/README.md) is a command for the terminal. It also gives a new session in Claude Code or Codex the facts of the project that its folder is linked to. To offer it to other people:

1. In `add-on/claude-code/service.mjs`, put your public address in `SERVICE_ADDRESS`.
2. Claim the npm package `oncetold`, or choose a free name in `add-on/package.json`. Remove `"private": true`, and run `npm publish` in that folder.
3. Put the content of `add-on/` in a public Git repository of its own. Claude Code installs its plugin from there.
4. Fill in `ADD_ON_PACKAGE` with the package's name and `ADD_ON_MARKETPLACE` with the repository, for example `oncetold/oncetold`.

Until both are filled in, a public address leaves the tool's commands out, so nobody is sent to a package that isn't yours. On your own computer, the pages show the planned names from `src/configuration/product.ts`.

## Work on the code

| Command                    | What it does                                                                                                         |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `bun run check`            | Checks types, code style and formatting, and runs the tests                                                          |
| `bun run test`             | Runs the tests, against a real Postgres that starts and stops by itself                                              |
| `bun run test:database`    | Keeps that Postgres running, so that each test run starts faster. `bun run test:database stop` ends it               |
| `bun run test:end-to-end`  | Tests the finished build in Microsoft Edge. Run `bun run build` first. For another browser: `BROWSER_CHANNEL=chrome` |
| `bun run database:migrate` | Only updates the tables                                                                                              |

| Folder                            | What is in it                                                                                                                                                               |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/modules/`                    | The server, one folder per subject: facts, projects, spaces, connector and so on. Each has its own routes, controllers, services, repository, model, domain rules and types |
| `src/server/`                     | Puts the modules together into one application                                                                                                                              |
| `src/features/`                   | The pages, one folder per subject                                                                                                                                           |
| `src/components/`, `src/browser/` | What the pages share                                                                                                                                                        |
| `src/app/`                        | Next.js addresses. They only point to the features and the server                                                                                                           |
| `src/configuration/`              | Settings, limits, durations and names                                                                                                                                       |
| `database/migrations/`            | The tables and access rules, in SQL                                                                                                                                         |
| `add-on/`                         | The terminal tool, and the plugin for Claude Code and Codex                                                                                                                 |
| `end-to-end-tests/`               | Tests in a real browser                                                                                                                                                     |

The thinking behind it is in [docs/features.md](docs/features.md), [docs/architecture.md](docs/architecture.md) and [docs/system-design.md](docs/system-design.md).
