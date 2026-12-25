# Oncetold: features

*25 December 2026. Stage 1 is built. "Oncetold" is a working name.*

This document says what the product does and for whom. [architecture.md](architecture.md) explains how the parts fit together and why. [system-design.md](system-design.md) has the detail a builder needs.

## What this is and why

People use several AI assistants, and each one knows a different piece of their work. Claude knows one decision, ChatGPT knows another, and Gemini and Grok know neither. No assistant has the complete picture, so people repeat themselves and get answers based on part of the facts.

Oncetold gives all of a person's assistants one shared set of facts that is always up to date. Someone tells Claude they are building project X. Later they ask ChatGPT about project X, and ChatGPT already knows. It works in every direction, and for any other AI tool that can connect.

## Words used in these documents

- **Space:** a closed area that holds projects, such as Work, Personal or one client.
- **Project:** a named subject inside a space, with a one-line description and optional nicknames.
- **Fact:** one short statement, such as "Launch is on 12 April 2027". It belongs to one project, or to the person ("Prefers short answers").
- **Summary:** a project's current facts, arranged under headings and short enough to read in one go.
- **Connector:** the official feature an assistant has for using an outside service.
- **Connection:** one assistant that a person has connected, and the spaces it may open.
- **Terminal tool:** the command `oncetold`. It reads and saves facts from a terminal.
- **Add-on:** the part of that tool that loads a summary when a session in Claude Code or Codex starts.

## Decided by the product owner

| Question | Decision |
|---|---|
| Who is it for? | Other people. That includes solo use and teams |
| How is context shared? | Through separate spaces. Facts are shared automatically inside a space and never across spaces |
| How do assistants reach it? | Connectors for Claude, ChatGPT, Gemini and Grok, plus an add-on for Claude Code and Codex, and a command for the terminal. No browser extension |
| How original is it? | Fully. It uses no other memory product's code, wording, data design or services, and it doesn't connect to one |

The product owner gave the go-ahead to build the rest as proposed, on the same day.

## Goals

- What a person tells one assistant is there for the others, without copying and pasting.
- People can always see what is stored, who saved it and through which assistant, and can correct or delete it.
- Spaces stay separate.
- The first release works well for one person. Teams come next, without a rebuild.

## Not part of this product

- **Storing conversations.** It keeps short facts only.
- **A chat app or a browser extension.** People stay in the assistants they already use.
- **Storing files or searching documents.**
- **Managing tasks.** Open items are notes, with no reminders or assignments.
- **End-to-end encryption.** Assistants need readable facts from our server, so our server has to be able to read them.
- **Running it on a customer's own servers.**

## What would make it a failure, even if it works

- People still have to copy and paste between assistants day to day.
- An assistant presents something outdated as current.
- Something from one space turns up in another.
- People can't tell what is stored or who saved it, or can't get rid of it.
- It fills up with small talk, guesses and repeats until the useful facts are buried.

## How it works for a person

**Setting up.** The person signs up on our website, chooses "Connect an assistant" and follows the steps for Claude. They sign in and pick which spaces Claude may open. They do the same for ChatGPT. Then they paste one line into each assistant's own settings, so it knows to look:

> I keep my projects, decisions and preferences in Oncetold. Check it when I mention a project or something from an earlier chat, and save there when I settle something new. If it disagrees with your own memory, trust Oncetold.

**Every day.** The examples in all three documents use the same made-up project.

```
In Claude
  Person:   I'm building a court booking app. We launch on 15 March.
  Claude:   Shall I add "Court Booking App" to your Work space?
  Person:   Yes.
  Claude:   Saved the project and the launch date.

The next day, in ChatGPT
  Person:   App review is slow. Move the court app launch to 12 April.
  ChatGPT:  Done. It was 15 March. I've replaced it with 12 April and noted why.

Later, in Claude Code, in the app's folder
  The summary is already loaded: launch on 12 April 2027, because app review is slow.
```

**Looking and correcting.** Everything is on the website.

```
Work > Court Booking App                                      [Copy summary]
A mobile app for booking tennis courts in Pune. Also called: Court app

Where it stands
   Payments work in test mode.                          Claude, 20 Dec
Decided
 * Launch is on 12 April 2027, because app review       ChatGPT, 24 Dec
   is slow.                                             1 earlier version
   The database is Postgres, because the team           Website, 3 Dec
   knows SQL.
Still open
   Choose a provider for refunds.                       Grok, 22 Dec

* pinned           for each fact: [Edit] [Pin] [Finished] [Undo] [Delete]
```

**When an assistant can't connect.** The person presses "Copy summary" and pastes the text into that assistant. To bring news back, they ask the assistant to list what was settled, and paste the list into Import.

## Requirements

Everything belongs to Stage 1 unless it says Stage 2. The stages are described further down.

### Accounts

- **R1. Sign up and sign in.** With Google, or with a code sent by email. There is no password to remember.
- **R2. Take everything out.** A person can download their spaces, projects and facts at any time, as JSON or as readable Markdown.
- **R3. Leave completely.** Deleting the account removes the person's spaces, projects, facts, connections and activity at once. Backups lose them within 30 days.

### Spaces

- **R4. Make spaces.** A person can create, rename and delete spaces. A new account starts with one, called Personal.
- **R5. Keep spaces apart.** Every request from an assistant works inside one space, and no answer mixes facts from two. Only the list of spaces and projects can name more than one. *Check:* automated tests try to read, search, save, replace and finish facts across spaces, and every attempt fails.
- **R6. Move things on purpose.** On the website, a person can move a project to another space, or a fact to another project. Assistants can't.

### Projects

- **R7. Make and describe projects.** A person can create, rename, archive and delete projects, and give each a one-line description and up to five nicknames. A name or nickname belongs to one project in a space.
- **R8. Avoid twins.** When an assistant asks to create a project whose name is close to an existing one, it is shown the existing one first, so the person can choose.
- **R9. Merge projects.** On the website, two projects in the same space can become one without losing facts.

### Facts

- **R10. Save short facts.** A fact is one statement of up to 500 characters, of one of these kinds:

| Kind | What it holds | Example |
|---|---|---|
| Background | What the project is, who is involved, useful details | Rahul designs the app and Priya runs marketing |
| Status | Where things stand now | Payments work in test mode |
| Decision | Something settled, including rules, budgets and deadlines, with the reason | Launch is on 12 April 2027, because app review is slow |
| Open item | Something still to do or decide | Choose a provider for refunds |
| Preference | How the person likes things done | Prefers short answers without jargon |

- **R11. Know where a fact came from.** Every fact shows who saved it, through which assistant, and when.
- **R12. Replace old facts.** A new fact can replace older ones. The old ones move to history with a link to the new one. Assistants get only current facts unless they ask for history.
- **R13. Finish facts.** An open item that is done, or a fact that is no longer true, can be marked as finished. It moves to history, which shows who finished it.
- **R14. Don't store repeats.** An exact repeat is stored once. When a new fact looks like a current one, the assistant is told straight away and the website lists the pair for the person to sort out.
- **R15. Refuse secrets.** Passwords, access keys, payment card numbers and government ID numbers are refused before anything is stored. The reply says why, without repeating the secret.
- **R16. Never take conversations.** No tool accepts more than ten facts of 500 characters each, so there is no way to send us a chat.
- **R17. Keep facts about a person private.** Facts about the person stay in the space where they were saved and are kept apart from project facts. Nobody else can ever see them, including in a shared space.

### What assistants can do

- **R18. Get the picture in one call.** Given a project's name or nickname, an assistant gets the description, the current facts under headings, and the person's preferences in that space. Every fact carries its date and source.
- **R19. Search.** An assistant can search one space or project, or read every current fact in a project.
- **R20. Save several facts at once.** One call can hold up to ten facts, about the project and the person, and a new project can bring its first facts along. An assistant that asks for permission then asks once.
- **R21. Be honest about saving.** An assistant hears "saved" only after the fact is stored, and every other connected assistant sees it on its next request. Otherwise it hears what was not saved and why.
- **R22. Ask rather than guess.** If the project or space isn't clear, the assistant gets the choices back and nothing is saved.
- **R23. No deleting.** An assistant can save, replace and finish facts, and create projects. It can't delete, move things between spaces or change its own access. The database refuses these too.
- **R24. Carry on without us.** If our service is slow or down, the assistant gets a clear message and the chat goes on.

### Connecting assistants

- **R25. Connect with a normal sign-in.** Claude, ChatGPT, Gemini and Grok connect through their own connector feature, with nothing to copy except our address. Any other AI tool that supports MCP, the open standard behind connectors, can use the same address.
- **R26. Choose what each assistant can open.** While connecting, the person picks the spaces, and "read" or "read and save" for each. Changes made later on the website apply from the assistant's next request.
- **R27. Disconnect at once.** A disconnected assistant is refused from its next request.
- **R28. Guide people through setup.** The website has steps for each assistant, the line to paste into its settings, and a test that ticks itself off once one assistant has saved a fact and another has read it.
- **R29. Copy a summary.** Each project has a button that copies its summary as text, for assistants that can't connect.

### Claude Code and Codex

- **R30. Load the summary at the start.** In a folder linked to a project, every session starts with the current summary loaded, without the assistant having to look it up.
- **R31. Link a folder once.** The link is one small file in the folder that holds the project's id.
- **R32. Never get in the way.** The add-on waits three seconds at most. If the summary doesn't load, one line says so and the session goes on.
- **R33. Read only.** The add-on's key can only read summaries, only from the spaces the person picked, and can be switched off on the website.

### The terminal

- **R45. Use it without an assistant.** One command reads a project, searches, saves, finishes facts and creates projects. The rules are the same as for assistants, and so is the choice of spaces.
- **R46. Sign in with the browser.** Nobody copies a key for this. The terminal shows up under Connections and can be disconnected there.
- **R47. Work in scripts.** Every answer is also available as JSON, a piped list saves one fact for each line, and the exit code says whether it worked.

### The website

- **R34. See everything.** Facts are listed by space and project, with search and filters for kind, assistant and date.
- **R35. Correct things.** A person can edit, pin, finish and restore facts. A pinned fact is always in the summary. Editing keeps the earlier version in history.
- **R36. Undo a save.** Undo removes a fact and brings back whatever it replaced. It works on several facts at once, for example everything one assistant saved today. Facts an assistant finished can be restored in the same way.
- **R37. Delete for good.** Deleting shows what will go, then removes the fact and all its earlier versions everywhere at once. Backups lose them within 30 days.
- **R38. See who did what.** An activity list shows which assistant read or saved something, in which project and when, for the last 90 days. It never contains the text of a fact.
- **R39. Bring in what assistants already know.** A person can paste text from an assistant's own memory page. It is split into lines, which they tick, edit and file under a project before anything is saved.
- **R40. Work on phones and computers.** The website works in current browsers on both and meets the WCAG 2.2 AA accessibility standard.

### Teams (Stage 2)

- **R41. Share a space.** An owner invites people by email, as an editor (read and save) or a viewer (read). The owner can hand the space over to a member, and has to do that or delete the space before closing their account.
- **R42. See who said what.** Shared facts show the person as well as the assistant.
- **R43. Handle disagreement.** If one member's fact replaces another's, the history keeps both and the first person sees it in their activity. If two current facts look alike but differ, both stay until an editor picks one.
- **R44. Remove someone.** Their access ends at once, and so does their assistants' access. Project facts they saved stay in the space.

## What works where today

This is what the companies' own pages say on 25 December 2026. The rules change often, and Stage 0 tests them.

| Assistant | Who can connect | Saving | Where the "check Oncetold" line goes |
|---|---|---|---|
| Claude | [All plans](https://support.claude.com/en/articles/11175166); the free plan allows one custom connector | Asks first; the person can choose "Always allow" | ["Instructions for Claude"](https://support.claude.com/en/articles/10185728), applied to every chat |
| ChatGPT | [Business, Enterprise and Edu](https://help.openai.com/en/articles/12584461), on the web. For personal plans we probably need to be approved for its plugin directory | [Asks first](https://developers.openai.com/api/docs/guides/custom-mcp-server); the choice lasts for that chat | [Custom instructions](https://help.openai.com/en/articles/8096356): up to 1,500 characters on Free and Go |
| Gemini | [Adults in the US](https://support.google.com/gemini/answer/17209137) with a personal account, in English | Asks for every save | ["Instructions for Gemini"](https://support.google.com/gemini/answer/16598625), applied to every chat |
| Grok | [All users](https://docs.grok.com/grok/connectors) | Not documented | Custom instructions; [a user reports](https://forum.cursor.com/t/grok-saved-customize-groks-response-not-auto-applied-on-new-chats-web-android-including-x-url-entry/174799) that new chats sometimes ignore them |
| Claude Code | Everyone. The connector [comes along](https://code.claude.com/docs/en/mcp#use-mcp-servers-from-claude-ai) from Claude on the web or takes one command, and our plugin loads the summary | Depends on the person's permission settings | Not needed: the summary loads by itself |
| Codex | Everyone, through one setup command, then [approving it once](https://learn.chatgpt.com/docs/hooks) in Codex | Asks every time, unless one line in its settings allows it | Not needed: the summary loads by itself |

In the four chat apps, the assistant decides for itself when to check Oncetold. The pasted line makes that more likely, but nothing can force it. A person can always say "check Oncetold" or "save that to Oncetold".

## Stages

**Stage 0: connection test.** Still to do, because it needs real accounts with all four assistants. It answers three questions: which plans and countries can connect, which can save, and how often each assistant checks by itself with and without the pasted line. The result decides which assistants Stage 1 launches with.

**Stage 1: one person.** R1 to R40, and R45 to R47. They are built and tested on one computer. What is left is a copy with a public address, a trial by invitation, and applications to Claude's connector directory and to the plugin directory that ChatGPT and Codex share.

**Stage 2: teams.** R41 to R44.

**Later, if there is a reason:**

| Idea | When it becomes worth doing |
|---|---|
| A summary file in the person's own Google Drive, kept up to date | Many people can't connect ChatGPT or Gemini. All four assistants can read Drive, but couldn't save this way |
| Search by meaning as well as by words | The search tests miss too often |
| Facts that end on a set date | Old status facts keep cluttering summaries |
| A weekly email of new facts | People don't notice wrong saves |
| An AI tidy-up of facts that look alike | Look-alikes pile up faster than people sort them out |
| Company-wide setup by an administrator | Larger teams ask for it |

## How we'll know it works

These targets are goals, not conditions for a release. Each assistant is measured separately with a fixed set of test chats, by hand in the real app.

An assistant isn't offered at launch if anything leaks, if it saves things nobody agreed to in more than one chat in twenty, or if it checks in fewer than half of the chats that need it. Between half and the target, its setup page tells people to say "check Oncetold".

| What we measure | Target |
|---|---|
| Questions about saved facts answered correctly, when the assistant has checked Oncetold | 95% |
| Chats about a saved project in which the assistant checks without being asked, with the line pasted in | 90% |
| Clear decisions in a chat that get saved | 80% |
| Saves of something the person never said or agreed to | Under 5% |
| Facts that leak between spaces or people | None |
| Time for a new person to connect two assistants | Under 10 minutes |

## Left for the product owner

Only the test accounts are needed for Stage 0. The name, the first countries and the legal pages are needed before the trial, because people keep what they set up there. The rest is needed before publishing.

- **Test accounts.** Stage 0 needs an account on each assistant: a personal and a business one for ChatGPT, and one in the US for Gemini. The test chats also need API access from all four companies.
- **A name.** Several existing products already call themselves a "context layer", so this one needs a distinct name and web address.
- **The first countries.** They decide where the data is stored, which government ID numbers are refused and which privacy laws apply.
- **A price.** Nothing here limits or charges anyone yet. ChatGPT's rules don't allow selling subscriptions inside ChatGPT, so payment would happen on our website.
- **Legal pages.** Both directories need a privacy policy, terms and a support contact. A lawyer should review them, because the product stores personal data.
- **A verified publisher.** OpenAI asks for a verified person or business before it publishes a plugin.
