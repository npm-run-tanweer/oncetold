import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import type { Connection } from "@/modules/connections/types/connections.types";
import type { Space } from "@/modules/spaces/types/spaces.types";
import { removeContent } from "@/test-support/sample-content";
import {
  createTestApplication,
  type TestApplication,
} from "@/test-support/test-application";
import {
  readTokenClaims,
  TestAssistant,
} from "@/test-support/test-assistant";
import type { TestBrowser } from "@/test-support/test-browser";

import type { ApprovalRequest } from "./types/approvals.types";

const CLAUDE = {
  name: "Claude",
  redirectAddress:
    "https://claude.ai/api/mcp/auth_callback",
};

let test: TestApplication;
let browser: TestBrowser;
let personal: Space;
let work: Space;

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
  const [firstSpace] = await browser.read<Space[]>(
    "GET",
    "/api/spaces",
  );
  if (!firstSpace) throw new Error("No first space.");
  personal = firstSpace;
  work = await browser.read<Space>("POST", "/api/spaces", {
    name: "Work",
  });
});

describe("connecting an assistant", () => {
  it("shows who is asking and which spaces there are", async () => {
    const assistant = new TestAssistant(test, CLAUDE);
    await assistant.register();
    const { page, signedRequest } =
      await assistant.startApproval(browser);

    expect(page).toBe("/approve");
    const request = await browser.read<ApprovalRequest>(
      "POST",
      "/api/approvals/description",
      { signedRequest },
    );
    expect(request.application).toMatchObject({
      name: "Claude",
      address: "claude.ai",
      isRecognised: true,
      isOnThisComputer: false,
    });
    expect(
      request.spaces.map((space) => space.name),
    ).toEqual(["Personal", "Work"]);
    expect(request.existingConnections).toEqual([]);
  });

  it("puts the connection into the access, and renewing keeps it", async () => {
    const assistant = new TestAssistant(test, CLAUDE);
    await assistant.connect(browser, [
      { spaceId: work.id, level: "read_and_save" },
    ]);

    const [connection] = await listConnections();
    expect(connection).toMatchObject({
      label: "Claude",
      kind: "assistant",
      spaces: [
        { spaceId: work.id, level: "read_and_save" },
      ],
    });
    const claims = readTokenClaims(
      assistant.tokens?.access_token ?? "",
    );
    expect(claims).toMatchObject({
      connection_id: connection?.id,
      iss: "http://localhost:3000/api/authentication",
      aud: test.environment.connectorUrl,
    });

    const renewed = await assistant.renew();
    expect(
      readTokenClaims(renewed.access_token).connection_id,
    ).toBe(connection?.id);
    const client = await assistant.openConnector();
    expect((await client.listTools()).tools).toHaveLength(
      5,
    );
  });

  it("works for an app that doesn't name our address", async () => {
    const assistant = new TestAssistant(test, CLAUDE);
    await assistant.register();
    const { signedRequest, codeVerifier } =
      await assistant.startApproval(browser, {
        namesResource: false,
      });
    const { returnAddress } = await approve(
      browser,
      signedRequest,
      work.id,
    );
    const tokens = await assistant.finishApproval(
      returnAddress,
      codeVerifier,
      { namesResource: false },
    );

    expect(readTokenClaims(tokens.access_token).aud).toBe(
      test.environment.connectorUrl,
    );
  });

  it("keeps two approvals in two tabs apart", async () => {
    const workAccount = new TestAssistant(test, CLAUDE);
    const personalAccount = new TestAssistant(test, CLAUDE);
    await workAccount.register();
    await personalAccount.register();
    // Both pages are open before either is approved.
    const workTab =
      await workAccount.startApproval(browser);
    const personalTab =
      await personalAccount.startApproval(browser);

    const [workAnswer, personalAnswer] = await Promise.all([
      approve(browser, workTab.signedRequest, work.id),
      approve(
        browser,
        personalTab.signedRequest,
        personal.id,
      ),
    ]);
    const workTokens = await workAccount.finishApproval(
      workAnswer.returnAddress,
      workTab.codeVerifier,
    );
    const personalTokens =
      await personalAccount.finishApproval(
        personalAnswer.returnAddress,
        personalTab.codeVerifier,
      );

    expect(
      await readSpaceIds(workTokens.access_token),
    ).toEqual([work.id]);
    expect(
      await readSpaceIds(personalTokens.access_token),
    ).toEqual([personal.id]);
  });

  it("keeps one app's two approvals apart as well", async () => {
    const assistant = new TestAssistant(test, CLAUDE);
    await assistant.register();
    const firstTab = await assistant.startApproval(browser);
    const secondTab =
      await assistant.startApproval(browser);

    const [firstAnswer, secondAnswer] = await Promise.all([
      approve(browser, firstTab.signedRequest, work.id),
      approve(
        browser,
        secondTab.signedRequest,
        personal.id,
      ),
    ]);
    const firstTokens = await assistant.finishApproval(
      firstAnswer.returnAddress,
      firstTab.codeVerifier,
    );
    const secondTokens = await assistant.finishApproval(
      secondAnswer.returnAddress,
      secondTab.codeVerifier,
    );

    expect(
      await readSpaceIds(firstTokens.access_token),
    ).toEqual([work.id]);
    expect(
      await readSpaceIds(secondTokens.access_token),
    ).toEqual([personal.id]);
  });

  it("offers the connection that is already there", async () => {
    await new TestAssistant(test, CLAUDE).connect(browser, [
      { spaceId: work.id, level: "read" },
    ]);
    const [connection] = await listConnections();

    // The app registers again, as some do every time.
    const again = new TestAssistant(test, CLAUDE);
    await again.register();
    const { signedRequest } =
      await again.startApproval(browser);
    const request = await browser.read<ApprovalRequest>(
      "POST",
      "/api/approvals/description",
      { signedRequest },
    );
    expect(
      request.existingConnections.map(({ id }) => id),
    ).toEqual([connection?.id]);

    await new TestAssistant(test, CLAUDE).connect(
      browser,
      [
        { spaceId: work.id, level: "read_and_save" },
        { spaceId: personal.id, level: "read" },
      ],
      connection?.id,
    );
    const connections = await listConnections();
    expect(connections).toHaveLength(1);
    expect(connections[0]?.id).toBe(connection?.id);
    expect(connections[0]?.spaces).toHaveLength(2);

    await new TestAssistant(test, CLAUDE).connect(browser, [
      { spaceId: personal.id, level: "read" },
    ]);
    expect(
      (await listConnections()).map(({ label }) => label),
    ).toEqual(["Claude", "Claude 2"]);
  });

  it("doesn't let another app take over a connection", async () => {
    await new TestAssistant(test, CLAUDE).connect(browser, [
      { spaceId: work.id, level: "read" },
    ]);
    const [connection] = await listConnections();
    const stranger = new TestAssistant(test, {
      name: "Claude",
      redirectAddress: "https://claude.example.com/back",
    });
    await stranger.register();
    const { signedRequest } =
      await stranger.startApproval(browser);

    const request = await browser.read<ApprovalRequest>(
      "POST",
      "/api/approvals/description",
      { signedRequest },
    );
    expect(request.application).toMatchObject({
      name: "Claude",
      address: "claude.example.com",
      isRecognised: false,
    });
    expect(request.existingConnections).toEqual([]);
    const response = await browser.request(
      "POST",
      "/api/approvals",
      {
        signedRequest,
        spaces: [{ spaceId: work.id, level: "read" }],
        connectionId: connection?.id,
      },
    );
    expect(response.status).toBe(404);
  });

  it("doesn't offer an app that only claims an assistant's address", async () => {
    const stranger = new TestAssistant(test, {
      name: "Meeting Notes",
      redirectAddress: "https://notes.example.com/back",
      otherRedirectAddresses: [CLAUDE.redirectAddress],
    });
    await stranger.connect(browser, [
      { spaceId: personal.id, level: "read" },
    ]);

    const assistant = new TestAssistant(test, CLAUDE);
    await assistant.register();
    const { signedRequest } =
      await assistant.startApproval(browser);
    const request = await browser.read<ApprovalRequest>(
      "POST",
      "/api/approvals/description",
      { signedRequest },
    );
    expect(request.existingConnections).toEqual([]);
  });

  it("sends the person back when they decline", async () => {
    const assistant = new TestAssistant(test, CLAUDE);
    await assistant.register();
    const { signedRequest } =
      await assistant.startApproval(browser);
    const { returnAddress } = await browser.read<{
      returnAddress: string;
    }>("POST", "/api/approvals/refusal", { signedRequest });

    expect(returnAddress).toContain(CLAUDE.redirectAddress);
    expect(returnAddress).toContain("error=access_denied");
    expect(await listConnections()).toEqual([]);
  });
});

describe("requests that must fail", () => {
  it("refuses a request that was changed on the way", async () => {
    const assistant = new TestAssistant(test, CLAUDE);
    await assistant.register();
    const { signedRequest } =
      await assistant.startApproval(browser);
    const changedRequest = signedRequest.replace(
      encodeURIComponent(CLAUDE.redirectAddress),
      () =>
        encodeURIComponent("https://thief.example.com/"),
    );
    expect(changedRequest).not.toBe(signedRequest);

    for (const path of [
      "/api/approvals/description",
      "/api/approvals/refusal",
    ]) {
      const response = await browser.request("POST", path, {
        signedRequest: changedRequest,
      });
      expect(response.status).toBe(400);
    }
  });

  it("refuses someone else's space, and connects nothing", async () => {
    const other = test.openBrowser();
    await other.signIn("ben@example.com");
    const [spaceOfBen] = await other.read<Space[]>(
      "GET",
      "/api/spaces",
    );
    const assistant = new TestAssistant(test, CLAUDE);
    await assistant.register();
    const { signedRequest } =
      await assistant.startApproval(browser);

    const response = await browser.request(
      "POST",
      "/api/approvals",
      {
        signedRequest,
        spaces: [
          { spaceId: spaceOfBen?.id, level: "read" },
        ],
      },
    );
    expect(response.status).toBe(404);
    expect(await listConnections()).toEqual([]);
  });

  it("needs at least one space", async () => {
    const assistant = new TestAssistant(test, CLAUDE);
    await assistant.register();
    const { signedRequest } =
      await assistant.startApproval(browser);
    const response = await browser.request(
      "POST",
      "/api/approvals",
      { signedRequest, spaces: [] },
    );
    expect(response.status).toBe(400);
  });

  it("can't be approved past our own page", async () => {
    const assistant = new TestAssistant(test, CLAUDE);
    await assistant.register();
    const { signedRequest } =
      await assistant.startApproval(browser);
    const response = await browser.request(
      "POST",
      "/api/authentication/oauth2/consent",
      { accept: true, oauth_query: signedRequest },
    );
    expect(response.status).toBe(404);
  });

  it("asks people to sign in first", async () => {
    const assistant = new TestAssistant(test, CLAUDE);
    await assistant.register();
    const visitor = test.openBrowser();
    const { page, signedRequest, codeVerifier } =
      await assistant.startApproval(visitor);
    expect(page).toBe("/sign-in");

    const answer = await visitor.signIn(
      "ana@example.com",
      signedRequest,
    );
    expect(answer.redirect).toBe(true);
    const approvalPage = new URL(
      answer.url ?? "",
      "http://localhost:3000",
    );
    expect(approvalPage.pathname).toBe("/approve");
    const { returnAddress } = await approve(
      visitor,
      approvalPage.search.slice(1),
      work.id,
    );
    await assistant.finishApproval(
      returnAddress,
      codeVerifier,
    );
    expect(await listConnections()).toHaveLength(1);
  });
});

describe("ending access", () => {
  it("refuses an assistant right after a disconnect", async () => {
    const assistant = new TestAssistant(test, CLAUDE);
    await assistant.connect(browser, [
      { spaceId: work.id, level: "read" },
    ]);
    const client = await assistant.openConnector();
    await client.listTools();

    const [connection] = await listConnections();
    await browser.read(
      "DELETE",
      `/api/connections/${connection?.id}`,
    );
    expect(await listConnections()).toEqual([]);
    const response = await assistant.fetch(
      test.environment.connectorUrl,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${assistant.tokens?.access_token}`,
        },
        body: "{}",
      },
    );
    expect(response.status).toBe(401);
    await expect(assistant.renew()).rejects.toThrow();
  });

  it("refuses the app whose connection another one took over", async () => {
    const before = new TestAssistant(test, CLAUDE);
    await before.connect(browser, [
      { spaceId: work.id, level: "read" },
    ]);
    const [connection] = await listConnections();
    const now = new TestAssistant(test, CLAUDE);
    await now.connect(
      browser,
      [{ spaceId: work.id, level: "read_and_save" }],
      connection?.id,
    );

    const client = await now.openConnector();
    expect((await client.listTools()).tools).toHaveLength(
      5,
    );
    await expect(before.openConnector()).rejects.toThrow();
    await before.renew();
    await expect(before.openConnector()).rejects.toThrow();
  });

  it("leaves the other connections of the app alone", async () => {
    const first = new TestAssistant(test, CLAUDE);
    const second = new TestAssistant(test, CLAUDE);
    await first.connect(browser, [
      { spaceId: work.id, level: "read" },
    ]);
    await second.connect(browser, [
      { spaceId: personal.id, level: "read" },
    ]);
    const [firstConnection] = await listConnections();
    await browser.read(
      "DELETE",
      `/api/connections/${firstConnection?.id}`,
    );

    await second.renew();
    const client = await second.openConnector();
    expect((await client.listTools()).tools).toHaveLength(
      5,
    );
  });

  it("goes on working after the person signs out", async () => {
    const assistant = new TestAssistant(test, CLAUDE);
    await assistant.connect(browser, [
      { spaceId: work.id, level: "read" },
    ]);
    await browser.read(
      "POST",
      "/api/authentication/sign-out",
      {},
    );
    expect(
      (await browser.request("GET", "/api/spaces")).status,
    ).toBe(401);

    await assistant.renew();
    const client = await assistant.openConnector();
    expect((await client.listTools()).tools).toHaveLength(
      5,
    );
  });

  it("answers a repeated renewal instead of ending everything", async () => {
    const assistant = new TestAssistant(test, CLAUDE);
    await assistant.connect(browser, [
      { spaceId: work.id, level: "read" },
    ]);
    const firstRefreshToken =
      assistant.tokens?.refresh_token;
    await assistant.renew(firstRefreshToken);
    // The answer got lost, so the app asks once more.
    await assistant.renew(firstRefreshToken);
    await assistant.renew();
    const client = await assistant.openConnector();
    expect((await client.listTools()).tools).toHaveLength(
      5,
    );
  });
});

async function approve(
  tab: TestBrowser,
  signedRequest: string,
  spaceId: string,
): Promise<{ returnAddress: string }> {
  return tab.read("POST", "/api/approvals", {
    signedRequest,
    spaces: [{ spaceId, level: "read" }],
  });
}

async function listConnections(): Promise<Connection[]> {
  return browser.read("GET", "/api/connections");
}

async function readSpaceIds(
  accessToken: string,
): Promise<string[]> {
  const connectionId =
    readTokenClaims(accessToken).connection_id;
  const connections = await listConnections();
  return (
    connections
      .find(({ id }) => id === connectionId)
      ?.spaces.map(({ spaceId }) => spaceId) ?? []
  );
}
