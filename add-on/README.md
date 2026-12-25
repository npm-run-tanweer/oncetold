# Oncetold for the terminal

Read and save the facts that your AI assistants share, from your terminal. The same tool starts Claude Code and Codex with a project's facts.

```sh
$ oncetold tell "Launch is on 12 April 2027, because app review is slow." --kind decision
Saved as f_9yj8kx4u.
```

It needs Node.js 20.12 or later and brings no other packages with it.

## Install it

```sh
npm install --global oncetold
```

Or put `npx` in front of a command to run it without installing: `npx oncetold show`.

**Before it is published,** install it from the project's folder instead. Everybody who has the code can do this:

```sh
npm install --global ./add-on
```

## Sign in

```sh
oncetold login
```

Your browser opens, and you pick the spaces that this terminal may read, or read and save. It then shows up under Connections on the website, where you can change or end its access.

**With a copy of your own,** name its address once: `oncetold login --address https://facts.example.com`. Any address other than your own computer has to start with `https://`.

**Without a browser,** for example over SSH, open the printed address on another computer. It ends on a page that doesn't load. Copy the address of that page and paste it into the terminal.

## Commands

| Command                                 | What it does                                                        |
| --------------------------------------- | ------------------------------------------------------------------- |
| `oncetold status`                       | Shows where you are signed in and which spaces are open             |
| `oncetold show [project]`               | Shows what is true about a project now                              |
| `oncetold find <words>`                 | Searches the facts. `--history` adds the replaced and finished ones |
| `oncetold tell "<fact>"`                | Saves a fact, or one for each piped line                            |
| `oncetold done <fact id>`               | Marks facts as finished                                             |
| `oncetold new "<name>" --description …` | Creates a project                                                   |
| `oncetold link [project]`               | Links this folder to a project                                      |
| `oncetold codex`                        | Loads a linked project's facts when Codex starts                    |
| `oncetold logout`                       | Ends the sign-in and forgets it on this computer                    |

`oncetold help` lists every option. With `--json`, a script gets the answer as JSON. A command that did what you asked ends with exit code 0, and any other with 1.

**Linking a folder** writes a small file, `.oncetold`, that holds the project's id and nothing secret. Commit it to Git, and the folder is linked for the whole team. Folders inside a linked folder are linked too.

## Start Claude Code and Codex with the facts

In a linked folder, both can start with the project's facts already loaded. This part uses a key of its own that can only read. On the website, open Connections, then Claude Code or Codex, and make one. It is shown once.

**Claude Code.** Run these in a terminal:

```sh
claude plugin marketplace add oncetold/oncetold
claude plugin install oncetold@oncetold
```

Then type `/plugin configure oncetold@oncetold` in Claude Code and paste the key. Claude Code keeps it with its other secrets.

**Codex.** Run `oncetold codex` and paste the key when it asks. Then type `/hooks` in Codex and trust the new hook. The key is kept in `.codex/oncetold/` in your home folder, readable only by you.

This only loads facts at the start. For looking up and saving during a session, add the connector as well. The website shows how, under Connections.

If you run Oncetold yourself, set `ONCETOLD_ADDRESS` to its address for this part.

## What it keeps and sends

- **On your computer:** the sign-in, in `.oncetold/sign-in.json` in your home folder, readable only by you. `oncetold logout` deletes it.
- **To the service:** what you type, and the id of the linked project. Never the folder's name, its files or your code.
- **When a session starts:** the project's id and the key. It waits three seconds at most, so a session always starts. If the facts don't load, you get a short message.

## Remove it

- **Codex:** `oncetold codex --remove`, which also deletes the key
- **Claude Code:** `claude plugin uninstall oncetold@oncetold`
- **The tool:** `oncetold logout`, then `npm uninstall --global oncetold`

Disconnect the key on the website as well. It stops working at once.

## Publish it

`oncetold` and `oncetold/oncetold` are planned names. Nobody has claimed them yet, so don't send people to them before you have.

1. In `claude-code/service.mjs`, put your public address in `SERVICE_ADDRESS`.
2. Claim the package name. If it is taken, choose another in `package.json`. Remove `"private": true` and run `npm publish` in this folder.
3. Put the content of this folder in a public Git repository. Claude Code installs the plugin from there.
4. Set `ADD_ON_PACKAGE` and `ADD_ON_MARKETPLACE` for the website. The commands on every page then show your names.
