import {
  mkdtemp,
  readdir,
  readFile,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { hostname, tmpdir } from "node:os";
import path from "node:path";

import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { limits } from "@/configuration/limits";
import type { Connection } from "@/modules/connections/types/connections.types";
import type { Space } from "@/modules/spaces/types/spaces.types";
import { removeContent } from "@/test-support/sample-content";
import { readRedirect } from "@/test-support/test-assistant";
import type { TestBrowser } from "@/test-support/test-browser";

import {
  runFile,
  type RunningProgram,
  startFile,
} from "./run-add-on";
import {
  type RunningService,
  startService,
} from "./start-service";

const APPROVAL_ADDRESS = /^http\S+\/oauth2\/authorize\S+$/m;
const FACT_ID = /f_\w{8}/;
const PROJECT_ID = /p_\w{8}/;
const TOOL_NAMES =
  /save_facts|search_facts|create_project|get_context|assistant/;

let service: RunningService;
let browser: TestBrowser;
let space: Space;
/** Stands for the person's home folder. */
let home: string;
/** Where the commands run. */
let folder: string;

beforeAll(async () => {
  service = await startService();
});
afterAll(() => service.stop());

beforeEach(async () => {
  await removeContent(service.test.database.database);
  service.rewriteAnswer = null;
  browser = service.openBrowser();
  await browser.signIn("ana@example.com");
  space = await browser.read<Space>("POST", "/api/spaces", {
    name: "Work",
  });
  home = await mkdtemp(path.join(tmpdir(), "home "));
  folder = await mkdtemp(path.join(tmpdir(), "project "));
  return async () => {
    await rm(home, { recursive: true });
    await rm(folder, { recursive: true });
  };
});

const readOptions = (input?: string) => ({
  folder,
  input,
  settings: { HOME: home, USERPROFILE: home },
});
const run = (words: string[], input?: string) =>
  runFile("command.mjs", words, readOptions(input));
const signInFile = () =>
  path.join(home, ".oncetold", "sign-in.json");
const readSignIn = async () =>
  JSON.parse(
    await readFile(signInFile(), "utf8"),
  ) as Record<string, string | number>;

const startLogin = () =>
  startFile(
    "command.mjs",
    ["login", "--address", service.address],
    readOptions(),
  );

/** Approves in the browser, up to the last redirect. */
async function approve(
  program: RunningProgram,
  level: "read" | "read_and_save" = "read_and_save",
): Promise<string> {
  const address = await vi.waitFor(() => {
    const [found] =
      APPROVAL_ADDRESS.exec(program.readOutput()) ?? [];
    if (!found) throw new Error("No address yet.");
    return new URL(found);
  }, 10_000);
  const page = readRedirect(
    await browser.request(
      "GET",
      `${address.pathname}${address.search}`,
    ),
  );
  const { returnAddress } = await browser.read<{
    returnAddress: string;
  }>("POST", "/api/approvals", {
    signedRequest: page.search.slice(1),
    spaces: [{ spaceId: space.id, level }],
    connectionId: null,
  });
  return returnAddress;
}

async function logIn(
  level?: "read" | "read_and_save",
): Promise<void> {
  const program = startLogin();
  await fetch(await approve(program, level));
  expect((await program.finished).exitCode).toBe(0);
}

const createProject = () =>
  run([
    "new",
    "Court Booking App",
    "--description",
    "Booking site for tennis courts",
  ]);

describe("signing in", () => {
  it("connects this terminal under a name of its own", async () => {
    const program = startLogin();
    const response = await fetch(await approve(program));
    expect(await response.text()).toContain(
      "Go back to your terminal",
    );

    const result = await program.finished;
    expect(result.exitCode).toBe(0);
    const name = `Terminal on ${hostname()}`.slice(
      0,
      limits.connectionLabelCharacters,
    );
    expect(result.output).toContain(name);
    const connections = await browser.read<Connection[]>(
      "GET",
      "/api/connections",
    );
    expect(connections).toMatchObject([
      { label: name, spaces: [{ spaceId: space.id }] },
    ]);

    const signIn = await readSignIn();
    expect(result.output + result.errors).not.toContain(
      signIn.accessToken,
    );
    expect(result.output + result.errors).not.toContain(
      signIn.refreshToken,
    );
    if (process.platform !== "win32") {
      expect((await stat(signInFile())).mode % 0o1000).toBe(
        0o600,
      );
    }
    expect(
      await readdir(path.join(home, ".oncetold")),
    ).toEqual(["sign-in.json"]);

    const status = await run(["status"]);
    expect(status.output).toContain(service.address);
    expect(status.output).toContain("Work");
  });

  it("takes a pasted address, and only for this sign-in", async () => {
    const program = startLogin();
    const returnAddress = await approve(program);
    const wrongAddress = new URL(returnAddress);
    wrongAddress.searchParams.set("state", "a-stranger's");
    const otherIssuer = new URL(returnAddress);
    otherIssuer.searchParams.set(
      "iss",
      "https://e.example",
    );

    for (const wrong of [wrongAddress, otherIssuer]) {
      const response = await fetch(wrong);
      expect(response.status).toBe(400);
      expect(await response.text()).toContain(
        "another sign-in",
      );
    }
    program.child.stdin.write(`${wrongAddress}\n`);
    await vi.waitFor(() =>
      expect(program.readErrors()).toContain(
        "another sign-in",
      ),
    );
    await expect(readSignIn()).rejects.toThrow();

    program.child.stdin.write(`  ${returnAddress} \n`);
    expect((await program.finished).exitCode).toBe(0);
    expect(await readSignIn()).toMatchObject({
      address: service.address,
    });
  });

  it("stops when the person declines", async () => {
    const program = startLogin();
    const returnAddress = new URL(await approve(program));
    returnAddress.searchParams.delete("code");
    returnAddress.searchParams.set(
      "error",
      "access_denied",
    );
    await fetch(returnAddress);
    const result = await program.finished;
    expect(result.exitCode).toBe(1);
    expect(result.errors).toContain("didn't allow access");
  });

  it.each([
    ["http://192.0.2.1", "has to start with https://"],
    ["oncetold.example.com", "has to start with https://"],
    ["ftp://localhost", "has to start with https://"],
    ["http://127.0.0.1:9", "didn't answer"],
  ])("refuses the address %s", async (address, message) => {
    const result = await run([
      "login",
      "--address",
      address,
    ]);
    expect(result.errors).toContain(message);
    expect(result.exitCode).toBe(1);
  });

  it("says so when nobody is signed in", async () => {
    for (const words of [
      ["status"],
      ["show"],
      ["tell", "A fact."],
    ]) {
      const result = await run(words);
      expect(result.errors).toBe(
        "You aren't signed in on this computer. Run: oncetold login\n",
      );
      expect(result.exitCode).toBe(1);
    }
  });

  it("forgets everything when signing out", async () => {
    await logIn();
    const { refreshToken, clientId, tokenAddress } =
      await readSignIn();
    const result = await run(["logout"]);
    expect(result.output).toContain("Signed out.");
    expect(
      await readdir(path.join(home, ".oncetold")),
    ).toEqual([]);

    const renewal = await fetch(String(tokenAddress), {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: String(refreshToken),
        client_id: String(clientId),
        resource: `${service.address}/mcp`,
      }),
    });
    expect(renewal.status).toBe(400);
  });
});

describe("access that has run out", () => {
  it("is renewed once when two commands need it", async () => {
    await logIn();
    const oldSignIn = await readSignIn();
    await writeFile(
      signInFile(),
      JSON.stringify({ ...oldSignIn, expiresAt: 0 }),
    );
    service.paths.length = 0;

    const results = await Promise.all([
      run(["show"]),
      run(["status"]),
      run(["find", "launch"]),
    ]);

    expect(
      results.map(({ exitCode, errors }) => [
        exitCode,
        errors,
      ]),
    ).toEqual([
      [0, ""],
      [0, ""],
      [0, ""],
    ]);
    expect(
      service.paths.filter((asked) =>
        asked.endsWith("/oauth2/token"),
      ),
    ).toHaveLength(1);
    const newSignIn = await readSignIn();
    expect(newSignIn.refreshToken).not.toBe(
      oldSignIn.refreshToken,
    );
    expect(newSignIn.expiresAt).toBeGreaterThan(Date.now());
  });

  it("ends when the terminal is disconnected", async () => {
    await logIn();
    const [connection] = await browser.read<Connection[]>(
      "GET",
      "/api/connections",
    );
    await browser.request(
      "DELETE",
      `/api/connections/${connection?.id}`,
    );
    const result = await run(["show"]);
    expect(result.errors).toContain("has ended");
    expect(result.exitCode).toBe(1);
  });
});

describe("facts in the terminal", () => {
  it("are saved, shown, found, replaced and finished", async () => {
    await logIn();
    const created = await createProject();
    expect(created.output).toMatch(
      /^Created Court Booking App \(p_\w{8}\), in space Work\.\n$/,
    );

    const linked = await run(["link", "court booking app"]);
    expect(linked.output).toMatch(
      /^This folder is linked to Court Booking App \(p_/,
    );
    expect(linked.output).toContain(
      (
        await readFile(
          path.join(folder, ".oncetold"),
          "utf8",
        )
      ).trim(),
    );

    const told = await run([
      "tell",
      "Launch is on 12 April 2027.",
      "--kind",
      "decision",
    ]);
    expect(told.output).toMatch(/^Saved as f_\w{8}\.\n$/);
    const [oldId = ""] = FACT_ID.exec(told.output) ?? [];

    const replaced = await run([
      "tell",
      "Launch",
      "moved to 3 May 2027.",
      "--kind=decision",
      "--replaces",
      oldId,
    ]);
    expect(replaced.output).toContain(
      `It replaces ${oldId}.`,
    );
    const [newId = ""] =
      FACT_ID.exec(replaced.output) ?? [];

    const shown = await run(["show"]);
    expect(shown.output).toContain("Decided\n");
    expect(shown.output).toContain(
      `${newId} Launch moved to 3 May 2027. (Terminal on`,
    );
    expect(shown.output).not.toContain("12 April");

    const found = await run(["find", "launch"]);
    expect(found.output).toContain(newId);
    expect(found.output).not.toContain(oldId);
    const history = await run([
      "find",
      "launch",
      "--history",
    ]);
    expect(history.output).toContain(oldId);

    const done = await run(["done", newId]);
    expect(done.output).toContain(
      `${newId} is finished: "Launch moved to 3 May 2027."`,
    );
    const nothingLeft = await run(["find", "launch"]);
    expect(nothingLeft.output).toContain(
      "There are no current facts",
    );
    expect(nothingLeft.exitCode).toBe(0);
  });

  it("can be about the person", async () => {
    await logIn();
    const told = await run([
      "tell",
      "Prefers short answers.",
      "--about-me",
    ]);
    expect(told.output).toMatch(/^Saved as /);
    const shown = await run(["show"]);
    expect(shown.output).toContain("Prefers short answers");
    const status = await run(["status"]);
    expect(status.output).not.toContain("short answers");
  });

  it("come from standard input, one on each line", async () => {
    await logIn();
    await createProject();
    const lines = Array.from(
      { length: 12 },
      (_, index) => `Court ${index + 1} has new lights.`,
    );
    const result = await run(
      ["tell", "--project", "Court Booking App"],
      `${lines.join("\r\n")}\r\n\r\n`,
    );
    expect(result.exitCode).toBe(0);
    expect(
      result.output.match(/Saved as f_/g),
    ).toHaveLength(12);

    const empty = await run(["tell"], "\n");
    expect(empty.errors).toContain("nothing to save");
    expect(empty.exitCode).toBe(1);
  });

  it("are refused with the reason and exit code 1", async () => {
    await logIn();
    await createProject();

    const secret = await run([
      "tell",
      "The password is hunter2-Kj8!x",
      "--project",
      "Court Booking App",
    ]);
    expect(secret.errors).toMatch(/^Not saved\. /);
    expect(secret.output).toBe("");
    expect(secret.exitCode).toBe(1);

    const unknown = await run([
      "tell",
      "Payments work.",
      "--project",
      "Court Bookings",
    ]);
    expect(unknown.errors).toContain(
      'Nothing was saved. No project is called "Court Bookings".',
    );
    expect(unknown.errors).toMatch(PROJECT_ID);
    expect(unknown.errors).toContain("oncetold new");
    expect(unknown.errors).not.toMatch(TOOL_NAMES);
    expect(unknown.exitCode).toBe(1);

    const similar = await run([
      "new",
      "Court Booking Apps",
      "--description",
      "Another one",
    ]);
    expect(similar.errors).toContain("--even-if-similar");
    expect(similar.errors).not.toMatch(TOOL_NAMES);
    expect(similar.exitCode).toBe(1);

    for (const words of [
      ["show", "Something else"],
      ["done", "f_22222222"],
      ["tell", "Yes.", "--kind", "idea"],
      ["link", "Court Booking Ap"],
    ]) {
      const result = await run(words);
      expect(result.exitCode, words[0]).toBe(1);
      expect(result.errors).not.toMatch(TOOL_NAMES);
    }
    expect(await readdir(folder)).toEqual([]);
  });

  it("stay as they are for a terminal that may only read", async () => {
    await logIn("read");
    const result = await createProject();
    expect(result.errors).toMatch(
      /^Nothing was saved\. This terminal may only read.*You can change/,
    );
    expect(result.exitCode).toBe(1);
  });
});

describe("what is printed", () => {
  it("can't control the terminal", async () => {
    await logIn();
    service.rewriteAnswer = (body) =>
      body.replace(
        "Work",
        String.raw`\u001b[2J\u009b31m\u202eWork\r`,
      );
    const shown = await run(["show"]);
    expect(shown.output).toContain("[2J31mWork (");
    expect(shown.output).not.toMatch(
      /[\u{1B}\u{9B}\u{202E}\r]/u,
    );
    const asJson = await run(["show", "--json"]);
    expect(asJson.output).toContain("Work");
    expect(asJson.output).not.toMatch(
      /[\u{1B}\u{9B}\u{202E}\r]/u,
    );
  });

  it("is JSON when a script asks for it", async () => {
    await logIn();
    const result = await run(["show", "--json"]);
    expect(JSON.parse(result.output)).toMatchObject({
      content: [{ type: "text" }],
      isError: false,
    });
  });

  it("explains wrong words", async () => {
    const unknown = await run(["remember", "this"]);
    expect(unknown.errors).toContain(
      "There is no command “remember”",
    );
    expect(unknown.exitCode).toBe(1);
    const option = await run(["show", "--loud"]);
    expect(option.errors).toMatch(
      /^Unknown option '--loud'\. To see the options/,
    );
    const help = await run(["--help"]);
    expect(help.output).toContain("oncetold <command>");
    expect(help.output).not.toContain("\u{1B}");
    expect(help.exitCode).toBe(0);
  });
});
