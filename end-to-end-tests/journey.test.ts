import { readFile } from "node:fs/promises";

import { expect, type Page, test } from "@playwright/test";

import { websitePages } from "@/configuration/website-pages";

import {
  ageSignIn,
  createEmail,
  enterCode,
  enterEmailAndCode,
  signIn,
} from "./support/accounts";
import {
  allowAccess,
  openApprovalPage,
} from "./support/assistants";

const findFact = (page: Page, text: string) =>
  page
    .getByRole("main")
    .getByRole("listitem")
    .filter({ hasText: text });

/** Opens the menu of a fact and picks something from it. */
async function pickFromMenu(
  page: Page,
  factText: string,
  itemName: string,
) {
  await findFact(page, factText)
    .getByRole("button", { name: "More actions" })
    .click();
  await page
    .getByRole("menuitem", { name: itemName })
    .click();
}

test("from a new account to a deleted one", async ({
  page,
}) => {
  const email = createEmail("journey");
  await signIn(page, email);
  await expect(
    page.getByRole("heading", { level: 1 }),
  ).toHaveText("Your assistants share nothing yet.");

  // An assistant connects and saves two facts.
  const claude = await allowAccess(
    page,
    await openApprovalPage(page, "Claude"),
  );
  await claude.callTool({
    name: "create_project",
    arguments: {
      name: "Garden Shed",
      description: "A shed behind the house",
      facts: [
        {
          text: "Work starts on 2 May 2027.",
          kind: "decision",
        },
        {
          text: "Order the timber.",
          kind: "open_item",
        },
      ],
    },
  });

  // Both are on the website, with the assistant's name.
  await page.goto(websitePages.home);
  await expect(
    page.getByRole("heading", { level: 1 }),
  ).toHaveText("Your assistants share 2 facts.");
  await page
    .getByRole("main")
    .getByRole("link", { name: "Garden Shed" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Garden Shed" }),
  ).toBeVisible();
  await expect(
    findFact(page, "Work starts on 2 May 2027."),
  ).toContainText("Claude");

  // The person corrects one, and the assistant sees it.
  await findFact(page, "Work starts on 2 May 2027.")
    .getByRole("button", { name: "Edit" })
    .click();
  await page
    .getByLabel("Fact", { exact: true })
    .fill("Work starts on 9 May 2027.");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(
    findFact(page, "Work starts on 9 May 2027."),
  ).toContainText("Website");
  const context = await claude.callTool({
    name: "get_context",
    arguments: { project: "garden shed" },
  });
  const contextText = JSON.stringify(context.content);
  expect(contextText).toContain("9 May 2027");
  expect(contextText).not.toContain("2 May 2027");

  // Undo brings the earlier version back.
  await pickFromMenu(
    page,
    "Work starts on 9 May 2027.",
    "Undo this save",
  );
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Undo" })
    .click();
  await expect(
    findFact(page, "Work starts on 2 May 2027."),
  ).toBeVisible();
  await expect(
    findFact(page, "Work starts on 9 May 2027."),
  ).toHaveCount(0);

  // Finished things move to the history.
  await findFact(page, "Order the timber.")
    .getByRole("button", { name: "Done" })
    .click();
  await expect(
    findFact(page, "Order the timber."),
  ).toHaveCount(0);
  await page
    .getByRole("radio", { name: "History" })
    .click();
  await expect(
    findFact(page, "Order the timber."),
  ).toContainText("Done");

  // Deleting is for good, and shows first what goes.
  await pickFromMenu(
    page,
    "Order the timber.",
    "Delete for good",
  );
  const deletion = page.getByRole("alertdialog");
  await expect(deletion).toContainText("Order the timber.");
  await deletion
    .getByRole("button", { name: "Delete for good" })
    .click();
  await expect(
    page.getByRole("heading", { name: "No history yet" }),
  ).toBeVisible();

  // What an assistant remembers can be brought in.
  await page.goto(websitePages.import);
  await page
    .getByLabel("Paste the answer here")
    .fill(
      "Here is what I know:\n- Prefers metric units.\n- The shed is 3 by 2 metres.",
    );
  await page
    .getByRole("button", { name: "Split into lines" })
    .click();
  await page
    .getByRole("checkbox", {
      name: "The shed is 3 by 2 metres.",
    })
    .click();
  await page
    .getByLabel("Where do the ticked lines belong?")
    .click();
  await page
    .getByRole("option", { name: "Garden Shed" })
    .click();
  await page
    .getByRole("button", { name: "Save 1 line" })
    .click();
  await expect(
    page.getByText("1 line from ChatGPT"),
  ).toBeVisible();
  await page.goto(`${websitePages.search}?search=metres`);
  await expect(
    findFact(page, "The shed is 3 by 2 metres."),
  ).toContainText("Garden Shed");

  // Taking the data out asks for a fresh sign-in first.
  await ageSignIn(email);
  await page.goto(websitePages.settings);
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download JSON" })
    .click();
  await page
    .getByRole("dialog", { name: "Is it you?" })
    .getByRole("button", { name: "Send me a code" })
    .click();
  await enterCode(page, email, "Confirm");
  const file = await (await download).path();
  expect(await readFile(file, "utf8")).toContain(
    "The shed is 3 by 2 metres.",
  );

  // Deleting the account cuts off the assistant too.
  await page
    .getByRole("button", { name: "Delete account" })
    .click();
  await page
    .getByRole("button", { name: "Delete everything" })
    .click();
  await page.waitForURL("/");
  await page.goto(websitePages.home);
  await page.waitForURL(`**${websitePages.signIn}`);
  await expect(
    claude.callTool({ name: "get_context", arguments: {} }),
  ).rejects.toThrow();
});

test("an assistant can bring a new person along", async ({
  page,
}) => {
  const opened = await openApprovalPage(page, "Codex");
  await page.waitForURL(`**${websitePages.signIn}**`);
  await enterEmailAndCode(page, createEmail("invited"));
  await expect(
    page.getByRole("heading", { name: "Connect Codex" }),
  ).toBeVisible();
  await page
    .getByRole("radio", { name: "Read", exact: true })
    .click();
  const codex = await allowAccess(page, opened);

  // Reading is allowed, and saving is not.
  const saving = await codex.callTool({
    name: "create_project",
    arguments: {
      name: "Garden Shed",
      description: "A shed",
    },
  });
  expect(JSON.stringify(saving.content)).toContain(
    "may only read",
  );

  // The person can change that, or end it.
  await page.goto(websitePages.connections);
  await expect(
    page.getByText("Reads Personal."),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "More actions for Codex" })
    .click();
  await page
    .getByRole("menuitem", { name: "Disconnect" })
    .click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Disconnect" })
    .click();
  await expect(
    page.getByText("Reads Personal."),
  ).toHaveCount(0);
  await expect(
    codex.callTool({ name: "get_context", arguments: {} }),
  ).rejects.toThrow();
});
