import type { Page } from "@playwright/test";

import { product } from "@/configuration/product";
import { TestAssistant } from "@/test-support/test-assistant";

import { applicationUrl } from "./service";

const CALLBACK_ADDRESSES = {
  Claude: "https://claude.ai/api/mcp/auth_callback",
  Codex: "http://127.0.0.1:43110/callback",
};

type AssistantName = keyof typeof CALLBACK_ADDRESSES;

/** Opens our page as if the assistant had sent us there. */
export async function openApprovalPage(
  page: Page,
  name: AssistantName,
): Promise<{
  assistant: TestAssistant;
  codeVerifier: string;
}> {
  const assistant = new TestAssistant(
    {
      environment: {
        connectorUrl: `${applicationUrl}${product.connectorPath}`,
      },
      application: { answer: (request) => fetch(request) },
    },
    { name, redirectAddress: CALLBACK_ADDRESSES[name] },
  );
  await assistant.register();
  const { authorizationUrl, codeVerifier } =
    await assistant.createApprovalAddress();
  // The browser never really leaves for the assistant.
  await page.route(
    `${CALLBACK_ADDRESSES[name]}**`,
    (route) => route.fulfill({ body: "Connected." }),
  );
  await page.goto(authorizationUrl.href);
  return { assistant, codeVerifier };
}

/** Allows the access that is chosen on the open page. */
export async function allowAccess(
  page: Page,
  {
    assistant,
    codeVerifier,
  }: Awaited<ReturnType<typeof openApprovalPage>>,
) {
  await page
    .getByRole("button", { name: "Allow", exact: true })
    .click();
  await page.waitForURL(/[?&]code=/);
  await assistant.finishApproval(page.url(), codeVerifier);
  return assistant.openConnector();
}
