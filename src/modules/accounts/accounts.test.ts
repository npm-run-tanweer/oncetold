import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import type { Space } from "@/modules/spaces/types/spaces.types";
import { removeContent } from "@/test-support/sample-content";
import {
  createTestApplication,
  type TestApplication,
} from "@/test-support/test-application";
import { TestAssistant } from "@/test-support/test-assistant";
import type { TestBrowser } from "@/test-support/test-browser";

import type { AccountExport } from "./types/accounts.types";

let test: TestApplication;
let browser: TestBrowser;
let spaceId: string;

beforeAll(async () => {
  test = await createTestApplication();
});

afterAll(async () => {
  await test.close();
});

beforeEach(async () => {
  await removeContent(test.database.database);
  browser = test.openBrowser();
  await browser.signIn("ana@example.com");
  const [space] = await browser.read<Space[]>(
    "GET",
    "/api/spaces",
  );
  spaceId = space?.id ?? "";
});

describe("the account", () => {
  it("keeps the time zone that the browser reports", async () => {
    expect(
      await browser.read("GET", "/api/account"),
    ).toMatchObject({
      email: "ana@example.com",
      timeZone: null,
    });
    await browser.read("PATCH", "/api/account", {
      timeZone: "Asia/Kolkata",
    });
    expect(
      await browser.read("GET", "/api/account"),
    ).toMatchObject({ timeZone: "Asia/Kolkata" });
    expect(
      (
        await browser.request("PATCH", "/api/account", {
          timeZone: "Mars/Olympus",
        })
      ).status,
    ).toBe(400);
  });
});

describe("taking everything out", () => {
  beforeEach(async () => {
    const creation = await browser.read<{
      project: { id: string };
    }>("POST", "/api/projects", {
      spaceId,
      name: "Court *App*",
      description: "For booking courts",
      nicknames: ["Courts"],
    });
    const saving = await browser.read<{
      results: { factId: string }[];
    }>("POST", "/api/facts", {
      projectId: creation.project.id,
      facts: [
        { text: "Launch is in March", kind: "decision" },
        {
          text: "Likes tea",
          kind: "preference",
          isAboutPerson: true,
        },
      ],
    });
    await browser.read(
      "PUT",
      `/api/facts/${saving.results[0]?.factId}`,
      { text: "Launch is in April", kind: "decision" },
    );
  });

  it("downloads facts and history as JSON", async () => {
    const response = await browser.request(
      "GET",
      "/api/account/export",
    );
    expect(
      response.headers.get("Content-Disposition"),
    ).toContain("oncetold-export.json");
    const accountExport =
      (await response.json()) as AccountExport;
    const [space] = accountExport.spaces;
    expect(space?.name).toBe("Personal");
    expect(
      space?.factsAboutPerson.map(({ text }) => text),
    ).toEqual(["Likes tea"]);
    expect(
      space?.projects[0]?.facts.map((fact) => [
        fact.text,
        fact.endedReason,
      ]),
    ).toEqual([
      ["Launch is in April", null],
      ["Launch is in March", "replaced"],
    ]);
  });

  it("downloads a document that people can read", async () => {
    const response = await browser.request(
      "GET",
      "/api/account/export?format=markdown",
    );
    const markdown = await response.text();
    expect(markdown).toContain("## Personal");
    expect(markdown).toContain(
      String.raw`### Court \*App\*`,
    );
    expect(markdown).toContain("Also called: Courts.");
    expect(markdown).toMatch(
      /\*\*Decided\*\*\n\n- Launch is in April\. \(Website, .+\)/,
    );
    expect(markdown).toMatch(
      /\*\*History\*\*\n\n- Launch is in March\. \(Website, .+, replaced on .+\)/,
    );
  });

  it("needs a recent sign-in", async () => {
    await test.database.database
      .collection("session")
      .updateMany(
        {},
        {
          $set: {
            createdAt: new Date(
              Date.now() - 11 * 60 * 1000,
            ),
          },
        },
      );
    for (const [method, path] of [
      ["GET", "/api/account/export"],
      ["DELETE", "/api/account"],
    ] as const) {
      const response = await browser.request(method, path);
      expect(response.status).toBe(403);
      expect(await response.json()).toMatchObject({
        error: { code: "fresh_sign_in_needed" },
      });
    }
    await browser.signIn("ana@example.com");
    await browser.read("GET", "/api/account/export");
  });

  it("removes every trace of the person", async () => {
    await new TestAssistant(test, {
      name: "Claude",
      redirectAddress:
        "https://claude.ai/api/mcp/auth_callback",
    }).connect(browser, [
      { spaceId, level: "read_and_save" },
    ]);
    const other = test.openBrowser();
    await other.signIn("diana@example.com");
    // Two codes that were asked for and never used.
    for (const email of [
      "ana@example.com",
      "diana@example.com",
    ]) {
      await browser.read(
        "POST",
        "/api/authentication/email-otp/send-verification-otp",
        { email, type: "sign-in" },
      );
    }

    await browser.read("DELETE", "/api/account");

    expect(
      (await browser.request("GET", "/api/account")).status,
    ).toBe(401);
    for (const collection of [
      "facts",
      "projects",
      "connections",
      "activity",
      "oauthConsent",
      "oauthRefreshToken",
    ]) {
      expect([
        collection,
        await test.database.database
          .collection(collection)
          .countDocuments(),
      ]).toEqual([collection, 0]);
    }
    expect(
      await test.database.database
        .collection("spaces")
        .countDocuments(),
    ).toBe(1);
    expect(
      await other.read("GET", "/api/account"),
    ).toMatchObject({ email: "diana@example.com" });
    const codes = await test.database.database
      .collection<{ identifier: string }>("verification")
      .find()
      .toArray();
    expect(codes.map((c) => c.identifier)).toEqual([
      "sign-in-otp-diana@example.com",
    ]);
  });
});
