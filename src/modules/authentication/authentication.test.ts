import { getMigrations } from "better-auth/db/migration";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import type { Space } from "@/modules/spaces/types/spaces.types";
import { createUsageLimitsModule } from "@/modules/usage-limits/usage-limits.module";
import { createModules } from "@/server/create-modules";
import { removeContent } from "@/test-support/sample-content";
import {
  createTestApplication,
  type TestApplication,
} from "@/test-support/test-application";

import { createAuthenticationModule } from "./authentication.module";

let test: TestApplication;

beforeAll(async () => {
  test = await createTestApplication({
    allowedSignUpEmails: [
      "ana@example.com",
      "ben@example.com",
    ],
  });
});

afterAll(async () => {
  await test.close();
});

beforeEach(async () => {
  await removeContent(test.database.database);
});

describe("signing up and in", () => {
  it("starts a new account with one space", async () => {
    const browser = test.openBrowser();
    await browser.signIn("ana@example.com");
    const spaces = await browser.read<Space[]>(
      "GET",
      "/api/spaces",
    );
    expect(spaces.map(({ name }) => name)).toEqual([
      "Personal",
    ]);

    // The second sign-in finds the same account.
    const otherBrowser = test.openBrowser();
    await otherBrowser.signIn("Ana@Example.com");
    expect(
      await otherBrowser.read("GET", "/api/spaces"),
    ).toEqual(spaces);
  });

  it("is by invitation while the list is set", async () => {
    await expect(
      test.openBrowser().signIn("eve@example.com"),
    ).rejects.toThrow(/by invitation/);
    const result = await test.database.database
      .collection("user")
      .find()
      .toArray();
    expect(result).toEqual([]);
  });

  it("gives up on a code after three wrong tries", async () => {
    const browser = test.openBrowser();
    await browser.read(
      "POST",
      "/api/authentication/email-otp/send-verification-otp",
      { email: "ana@example.com", type: "sign-in" },
    );
    const code =
      test.emails.at(-1)?.text.match(/\b\d{6}\b/)?.[0] ??
      "";
    const wrongCode =
      code === "111111" ? "222222" : "111111";
    const signIn = (attempt: string) =>
      browser.request(
        "POST",
        "/api/authentication/sign-in/email-otp",
        { email: "ana@example.com", otp: attempt },
      );
    for (let attempt = 0; attempt < 3; attempt += 1) {
      expect((await signIn(wrongCode)).status).toBe(400);
    }
    expect((await signIn(code)).ok).toBe(false);
  });

  it("sends five codes an hour, until one is used", async () => {
    const browser = test.openBrowser();
    const sendCode = () =>
      browser.request(
        "POST",
        "/api/authentication/email-otp/send-verification-otp",
        { email: "Ben@example.com", type: "sign-in" },
      );
    for (let count = 0; count < 5; count += 1) {
      expect((await sendCode()).status).toBe(200);
    }
    const emailCount = test.emails.length;
    const refusal = await sendCode();
    expect(refusal.status).toBe(429);
    expect(await refusal.json()).toMatchObject({
      code: "TOO_MANY_CODES",
    });
    expect(test.emails).toHaveLength(emailCount);

    // The newest code still works.
    await browser.read(
      "POST",
      "/api/authentication/sign-in/email-otp",
      {
        email: "ben@example.com",
        otp: test.emails
          .at(-1)
          ?.text.match(/\b\d{6}\b/)?.[0],
      },
    );
    expect((await sendCode()).status).toBe(200);
  });

  it("refuses what isn't an email address or a sign-in", async () => {
    const browser = test.openBrowser();
    const sendCode = async (
      email: string,
      type: string,
    ) => {
      const response = await browser.request(
        "POST",
        "/api/authentication/email-otp/send-verification-otp",
        { email, type },
      );
      const { code } = (await response.json()) as {
        code: string;
      };
      return [response.status, code];
    };
    const longEmail = `${"a".repeat(250)}@example.com`;
    const emailCount = test.emails.length;
    expect(await sendCode(longEmail, "sign-in")).toEqual([
      400,
      "INVALID_EMAIL",
    ]);
    expect(await sendCode("ana", "sign-in")).toEqual([
      400,
      "INVALID_EMAIL",
    ]);
    expect(
      await sendCode("ana@example.com", "forget-password"),
    ).toEqual([400, "INVALID_REQUEST"]);
    expect(test.emails).toHaveLength(emailCount);
  });

  it("doesn't read long requests from strangers", async () => {
    const response = await test
      .openBrowser()
      .request(
        "POST",
        "/api/authentication/oauth2/register",
        { client_name: "a".repeat(20_000) },
      );
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: { code: "invalid_request" },
    });
  });

  it("says when an email couldn't be sent, and logs no address", async () => {
    const written = vi
      .spyOn(process.stdout, "write")
      .mockReturnValue(true);
    vi.spyOn(test.emails, "push").mockImplementationOnce(
      () => {
        throw new Error("No room for ana@example.com");
      },
    );
    const response = await test
      .openBrowser()
      .request(
        "POST",
        "/api/authentication/email-otp/send-verification-otp",
        { email: "ana@example.com", type: "sign-in" },
      );
    const log = written.mock.calls.join("");
    vi.restoreAllMocks();
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      code: "EMAIL_NOT_SENT",
    });
    expect(log).toContain("email_not_sent");
    expect(log).not.toContain("ana@");
  });

  it("opens only the addresses that we use", async () => {
    const browser = test.openBrowser();
    await browser.signIn("ana@example.com");
    for (const path of [
      "delete-user",
      "email-otp/request-password-reset",
      "email-otp/verify-email",
      "oauth2/consent",
      "set-password",
      "sign-up/email",
      "update-user",
    ]) {
      expect(
        (
          await browser.request(
            "POST",
            `/api/authentication/${path}`,
            {},
          )
        ).status,
      ).toBe(404);
    }
  });

  it("answers visitors with 401 on every part of the API", async () => {
    const visitor = test.openBrowser();
    for (const path of [
      "account",
      "activity",
      "connections",
      "facts",
      "look-alikes",
      "projects",
      "spaces",
    ]) {
      expect(
        (await visitor.request("GET", `/api/${path}`))
          .status,
      ).toBe(401);
    }
  });

  it("refuses a form from another website", async () => {
    const browser = test.openBrowser();
    await browser.signIn("ana@example.com");
    const response = await test.application.answer(
      new Request("http://localhost:3000/api/spaces", {
        method: "POST",
        headers: {
          ...browser.createHeaders(),
          Origin: "https://thief.example.com",
          "Content-Type": "text/plain",
        },
        body: JSON.stringify({ name: "Planted" }),
      }),
    );
    expect(response.status).toBe(403);
  });
});

describe("the sign-in library's collections", () => {
  it("lose apps that nobody approved within a week", async () => {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    const hour = 60 * 60 * 1000;
    await test.database.database
      .collection("oauthClient")
      .insertMany([
        {
          id: "new",
          clientId: "new",
          redirectUris: [],
          createdAt: new Date(now - day),
          updatedAt: new Date(now - day),
        },
        {
          id: "never-used",
          clientId: "never-used",
          redirectUris: [],
          createdAt: new Date(now - 8 * day),
          updatedAt: new Date(now - 8 * day),
        },
        {
          id: "used",
          clientId: "used",
          redirectUris: [],
          createdAt: new Date(now - 8 * day),
          updatedAt: new Date(now - 8 * day + hour),
        },
        {
          id: "https://old.example.com/app",
          clientId: "https://old.example.com/app",
          redirectUris: [],
          createdAt: new Date(now - 30 * day),
          updatedAt: new Date(now - 29 * day),
        },
        {
          id: "https://seen.example.com/app",
          clientId: "https://seen.example.com/app",
          redirectUris: [],
          createdAt: new Date(now - 30 * day),
          updatedAt: new Date(now - day),
        },
      ]);
    await test.application.removeOldRecords();
    const rows = await test.database.database
      .collection<{ id: string }>("oauthClient")
      .find()
      .sort({ id: 1 })
      .toArray();
    expect(rows.map(({ id }) => id)).toEqual([
      "https://seen.example.com/app",
      "new",
      "used",
    ]);
  });

  it("lose what has expired once a day", async () => {
    const browser = test.openBrowser();
    await browser.signIn("ana@example.com");
    await test.openBrowser().signIn("ben@example.com");
    const ben = await test.database.database
      .collection<{ id?: string; _id?: unknown }>("user")
      .findOne({ email: "ben@example.com" });
    const benId = ben?.id ?? String(ben?._id);
    await test.database.database
      .collection("session")
      .updateMany(
        { userId: benId },
        {
          $set: {
            expiresAt: new Date(
              Date.now() - 24 * 60 * 60 * 1000,
            ),
          },
        },
      );
    await test.application.removeOldRecords();
    const count = await test.database.database
      .collection("session")
      .countDocuments();
    expect(count).toBe(1);
    await browser.read("GET", "/api/spaces");
  });
});
