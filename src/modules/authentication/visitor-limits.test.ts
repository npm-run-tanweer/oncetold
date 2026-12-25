import type { GenericEndpointContext } from "better-auth";
import type { Db } from "mongodb";
import {
  afterAll,
  beforeAll,
  expect,
  it,
  vi,
} from "vitest";

import { UsageLimitsService } from "@/modules/usage-limits/services/usage-limits.service";
import {
  createTestApplication,
  type TestApplication,
} from "@/test-support/test-application";

import { isApplicationAllowed } from "./helpers/is-application-allowed";

// Only then does the library look at visitors' addresses.
vi.hoisted(() => {
  vi.stubEnv("NODE_ENV", "production");
});

const OWNER = "192.0.2.10";
const STRANGER = "198.51.100.20";

let test: TestApplication;

beforeAll(async () => {
  test = await createTestApplication();
});

afterAll(async () => {
  await test.close();
  vi.unstubAllEnvs();
});

function post(
  path: string,
  visitorAddress: string,
  body: unknown,
): Promise<Response> {
  return test.application.answer(
    new Request(
      `http://localhost:3000/api/authentication${path}`,
      {
        method: "POST",
        headers: {
          Origin: "http://localhost:3000",
          "Content-Type": "application/json",
          "X-Forwarded-For": visitorAddress,
        },
        body: JSON.stringify(body),
      },
    ),
  );
}

it("a stranger can't lock somebody out", async () => {
  const email = "ana@example.com";
  const sendCode = async (visitorAddress: string) => {
    const { status } = await post(
      "/email-otp/send-verification-otp",
      visitorAddress,
      { email, type: "sign-in" },
    );
    return status;
  };
  const tryCode = (visitorAddress: string, code = "") =>
    post("/sign-in/email-otp", visitorAddress, {
      email,
      otp: code,
    });

  for (let count = 0; count < 5; count += 1) {
    expect(await sendCode(STRANGER)).toBe(200);
  }
  expect(await sendCode(STRANGER)).toBe(429);
  for (let count = 0; count < 10; count += 1) {
    await tryCode(STRANGER, "000000");
  }
  const refusal = await tryCode(STRANGER, "000000");
  expect(await refusal.json()).toMatchObject({
    code: "TOO_MANY_WRONG_CODES",
  });

  expect(await sendCode(OWNER)).toBe(200);
  const code = test.emails
    .at(-1)
    ?.text.match(/\b\d{6}\b/)?.[0];
  expect((await tryCode(OWNER, code)).status).toBe(200);
});

it("counts new apps for each visitor, and known ones never", async () => {
  const usageLimitsService = new UsageLimitsService(
    () => 0,
  );
  const database = {
    collection: () => ({
      findOne: ({ clientId }: { clientId: string }) =>
        Promise.resolve(
          clientId.includes("known") ? { _id: clientId } : null,
        ),
    }),
  } as unknown as Db;
  const isAllowed = (
    visitorAddress: string,
    clientId = "https://new.example.com",
  ) =>
    isApplicationAllowed(
      clientId,
      {
        request: new Request("http://localhost:3000", {
          headers: { "X-Forwarded-For": visitorAddress },
        }),
        context: { options: {} },
      } as GenericEndpointContext,
      { database, usageLimitsService },
    );
  for (let count = 0; count < 10; count += 1) {
    expect(await isAllowed(STRANGER)).toBe(true);
  }
  expect(await isAllowed(STRANGER)).toBe(false);
  expect(await isAllowed(OWNER)).toBe(true);
  expect(
    await isAllowed(STRANGER, "https://known.example.com"),
  ).toBe(true);
});
