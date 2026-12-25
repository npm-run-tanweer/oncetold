import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import { createIdentifier } from "@/common/identifiers";
import { product } from "@/configuration/product";

import {
  isProjectId,
  LINK_FILE_NAME,
} from "../claude-code/service.mjs";
import pluginFile from "../claude-code/.claude-plugin/plugin.json";
import marketplaceFile from "../.claude-plugin/marketplace.json";
import { runFile, runInShell } from "./run-add-on";
import {
  FACTS,
  GOOD_KEY,
  PROJECT_IDS,
  startStandInService,
} from "./stand-in-service";

const SCRIPT = "claude-code/session-start.mjs";

let service: Awaited<
  ReturnType<typeof startStandInService>
>;
/** Its name is difficult on purpose. */
let folder: string;

beforeAll(async () => {
  service = await startStandInService();
});
afterAll(() => service.stop());
beforeEach(async () => {
  folder = await mkdtemp(
    path.join(tmpdir(), "it's a folder "),
  );
  return () => rm(folder, { recursive: true });
});

const linkTo = (projectId: string) =>
  writeFile(
    path.join(folder, LINK_FILE_NAME),
    `${projectId}\r\nmore text`,
  );

const startSession = (
  settings: Record<string, string> = {},
  sessionFolder = folder,
) =>
  runFile(SCRIPT, [], {
    folder: tmpdir(),
    input: JSON.stringify({
      cwd: sessionFolder,
      hook_event_name: "SessionStart",
    }),
    settings: {
      ONCETOLD_ADDRESS: service.address,
      CLAUDE_PLUGIN_OPTION_KEY: GOOD_KEY,
      ...settings,
    },
  });

describe("starting a session", () => {
  it("loads the facts in a folder below the link", async () => {
    await linkTo(PROJECT_IDS.known);
    const deepFolder = path.join(folder, "source", "deep");
    await mkdir(deepFolder, { recursive: true });
    const requestCount = service.requests.length;

    const result = await startSession({}, deepFolder);

    expect(JSON.parse(result.output)).toEqual({
      systemMessage:
        "Oncetold: Court Booking App, in space Work",
      hookSpecificOutput: {
        hookEventName: "SessionStart",
        additionalContext: FACTS,
      },
    });
    expect(result.exitCode).toBe(0);
    const [request, ...others] =
      service.requests.slice(requestCount);
    expect(others).toEqual([]);
    expect(request?.url).toBe(
      `/v1/projects/${PROJECT_IDS.known}/summary`,
    );
    expect(JSON.stringify(request?.headers)).not.toContain(
      "folder",
    );
  });

  it("says nothing without a link, or with a wrong one", async () => {
    expect(await startSession()).toMatchObject({
      output: "",
      errors: "",
      exitCode: 0,
    });
    await linkTo("../../v1/secrets");
    expect(await startSession()).toMatchObject({
      output: "",
      exitCode: 0,
    });
  });

  it.each([
    ["deleted", "isn't available", {}],
    ["broken", "didn't load", {}],
    ["silent", "didn't load", {}],
    ["elsewhere", "didn't load", {}],
    [
      "known",
      "isn't valid any more",
      { CLAUDE_PLUGIN_OPTION_KEY: "otk_old" },
    ],
    [
      "known",
      "has no key yet",
      { CLAUDE_PLUGIN_OPTION_KEY: "" },
    ],
    [
      "known",
      "didn't load",
      { ONCETOLD_ADDRESS: "http://127.0.0.1:9" },
    ],
    // The key must not travel in plain text.
    [
      "known",
      "didn't load",
      { ONCETOLD_ADDRESS: "http://192.0.2.1" },
    ],
  ] as const)(
    "goes on when the project is %s: %s %o",
    async (project, message, settings) => {
      await linkTo(PROJECT_IDS[project]);
      const result = await startSession(settings);
      const answer = JSON.parse(result.output) as Record<
        string,
        string
      >;
      expect(answer.systemMessage).toContain(message);
      expect(answer.hookSpecificOutput).toBeUndefined();
      expect(result.exitCode).toBe(0);
      expect(result.seconds).toBeLessThan(6);
    },
  );

  it("doesn't take the key to another address", () => {
    expect(
      service.requests.some(({ url }) => url === "/stolen"),
    ).toBe(false);
  });
});

describe("the setup for Codex", () => {
  const OTHER_HOOKS = {
    description: "Mine",
    hooks: {
      SessionStart: [
        {
          matcher: "startup",
          hooks: [{ type: "command", command: "mine" }],
        },
      ],
      Stop: [
        { hooks: [{ type: "command", command: "bell" }] },
      ],
    },
  };
  const hooksFile = () => path.join(folder, "hooks.json");
  const readHooks = async () =>
    JSON.parse(
      await readFile(hooksFile(), "utf8"),
    ) as typeof OTHER_HOOKS;
  const runCodexSetup = (
    words: string[] = [],
    key = GOOD_KEY,
  ) =>
    runFile("command.mjs", ["codex", ...words], {
      folder: tmpdir(),
      input: `${key}\n`,
      settings: {
        CODEX_HOME: folder,
        ONCETOLD_ADDRESS: service.address,
      },
    });

  it("adds one hook that works, and keeps the others", async () => {
    await writeFile(
      hooksFile(),
      JSON.stringify(OTHER_HOOKS),
    );
    expect((await runCodexSetup()).exitCode).toBe(0);
    expect((await runCodexSetup()).exitCode).toBe(0);

    const { hooks, description } = await readHooks();
    expect(description).toBe("Mine");
    expect(hooks.Stop).toEqual(OTHER_HOOKS.hooks.Stop);
    expect(hooks.SessionStart).toHaveLength(2);
    expect(hooks.SessionStart[0]).toEqual(
      OTHER_HOOKS.hooks.SessionStart[0],
    );

    await linkTo(PROJECT_IDS.known);
    const command =
      hooks.SessionStart[1]?.hooks[0]?.command ?? "";
    const result = await runInShell(command, {
      folder,
      input: JSON.stringify({ cwd: folder }),
      settings: { ONCETOLD_ADDRESS: service.address },
    });
    // Codex would show a message as a warning.
    expect(JSON.parse(result.output)).toEqual({
      hookSpecificOutput: {
        hookEventName: "SessionStart",
        additionalContext: FACTS,
      },
    });
  });

  it("leaves nothing behind when it is removed", async () => {
    await writeFile(
      hooksFile(),
      JSON.stringify(OTHER_HOOKS),
    );
    await runCodexSetup();
    await runCodexSetup(["--remove"]);
    expect(await readHooks()).toEqual(OTHER_HOOKS);
    expect(await readdir(folder)).toEqual(["hooks.json"]);

    await rm(hooksFile());
    await runCodexSetup();
    await runCodexSetup(["--remove"]);
    expect(await readdir(folder)).toEqual([]);
  });

  it("doesn't touch a file that it can't read", async () => {
    await writeFile(hooksFile(), "{ broken");
    const result = await runCodexSetup();
    expect(result.exitCode).toBe(1);
    expect(result.errors).toContain("isn't valid JSON");
    expect(await readFile(hooksFile(), "utf8")).toBe(
      "{ broken",
    );
    expect(await readdir(folder)).toEqual(["hooks.json"]);
  });

  it("refuses keys that don't work", async () => {
    const wrongForm = await runCodexSetup([], "hello");
    expect(wrongForm.errors).toContain("isn't a key");
    const unknown = await runCodexSetup(
      [],
      `otk_${"b".repeat(43)}`,
    );
    expect(unknown.errors).toContain(
      "doesn't know this key",
    );
    expect(await readdir(folder)).toEqual([]);
  });
});

describe("linking a folder", () => {
  it("writes the file that the session looks for", async () => {
    const result = await runFile(
      "command.mjs",
      ["link", PROJECT_IDS.known],
      { folder },
    );
    expect(result.output.trim()).toBe(
      `This folder is linked to ${PROJECT_IDS.known}.`,
    );
    expect((await startSession()).output).toContain(
      "Launch is on 12 April 2027.",
    );
  });

  it("refuses anything but a project id", async () => {
    const result = await runFile(
      "command.mjs",
      ["link", "court-app"],
      { folder },
    );
    expect(result.exitCode).toBe(1);
    expect(await readdir(folder)).toEqual([]);
  });
});

it("uses the same names as the service", () => {
  expect(pluginFile.name).toBe(product.serverName);
  expect(marketplaceFile.name).toBe(product.serverName);
  expect(LINK_FILE_NAME).toBe(product.linkFileName);
  expect(GOOD_KEY).toMatch(
    new RegExp(`^${product.sessionKeyPrefix}`),
  );
  for (let count = 0; count < 50; count += 1) {
    expect(isProjectId(createIdentifier("project"))).toBe(
      true,
    );
  }
});
