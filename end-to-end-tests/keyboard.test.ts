import { expect, type Page, test } from "@playwright/test";

import { publicPages } from "@/configuration/public-pages";
import { websitePages } from "@/configuration/website-pages";

import { createEmail, readCode } from "./support/accounts";

const MOST_STEPS = 60;

/** Presses Tab until the focus is on what has this name. */
async function goTo(
  page: Page,
  role: Parameters<Page["getByRole"]>[0],
  name: string,
) {
  const target = page
    .getByRole(role, { name, exact: true })
    .first();
  await target.waitFor();
  for (let step = 0; step < MOST_STEPS; step += 1) {
    const isThere = await target.evaluate(
      (element) => element === document.activeElement,
    );
    if (isThere) return target;
    await page.keyboard.press("Tab");
  }
  throw new Error(`Tab never reaches "${name}".`);
}

test("everything works with the keyboard", async ({
  page,
}) => {
  const { keyboard } = page;
  const email = createEmail("keyboard");
  await page.goto(websitePages.signIn);
  await goTo(page, "textbox", "Email");
  await keyboard.type(email);
  await keyboard.press("Enter");
  // The field for the code takes the focus by itself.
  await expect(
    page.getByLabel("Code", { exact: true }),
  ).toBeFocused();
  await keyboard.type(await readCode(email));
  await keyboard.press("Enter");
  await page.waitForURL(`**${websitePages.home}`);

  // The first stop jumps over the menu.
  await page.reload();
  await keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to the content" }),
  ).toBeFocused();
  await keyboard.press("Enter");

  await goTo(page, "button", "New project");
  await keyboard.press("Enter");
  await expect(
    page.getByLabel("Name", { exact: true }),
  ).toBeFocused();
  await keyboard.type("Garden Shed");
  await keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Garden Shed" }),
  ).toBeVisible();

  await goTo(page, "button", "Add a fact");
  await keyboard.press("Enter");
  await expect(
    page.getByLabel("Fact", { exact: true }),
  ).toBeFocused();
  await keyboard.type("Work starts on 2 May 2027.");
  await keyboard.press("Control+Enter");
  await expect(
    page.getByText("Work starts on 2 May 2027."),
  ).toBeVisible();

  // Closing a dialog leads back to where it was opened.
  const edit = await goTo(page, "button", "Edit");
  await keyboard.press("Enter");
  await expect(
    page.getByLabel("Fact", { exact: true }),
  ).toBeFocused();
  await keyboard.press("Escape");
  await expect(edit).toBeFocused();

  // The same goes for a dialog that a menu has opened.
  const menu = await goTo(page, "button", "More actions");
  await keyboard.press("Enter");
  await expect(page.getByRole("menu")).toBeVisible();
  await keyboard.press("End");
  await expect(
    page.getByRole("menuitem", { name: "Delete for good" }),
  ).toBeFocused();
  await keyboard.press("Enter");
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await keyboard.press("Escape");
  await expect(menu).toBeFocused();
});

test("the practice terminal works with the keyboard", async ({
  page,
}) => {
  await page.goto(publicPages.commandLine.address);
  const command = await goTo(
    page,
    "textbox",
    "Type a command",
  );
  await page.keyboard.type(
    'oncetold tell "The shed is green."',
  );
  await page.keyboard.press("Enter");
  await page.keyboard.type("oncetold find shed");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("log")).toContainText(
    "1 fact found",
  );
  await page.keyboard.press("ArrowUp");
  await expect(command).toHaveValue("oncetold find shed");
});
