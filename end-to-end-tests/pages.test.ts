import {
  type Browser,
  type BrowserContext,
  expect,
  test,
} from "@playwright/test";

import { publicPages } from "@/configuration/public-pages";
import { websitePages } from "@/configuration/website-pages";

import {
  addExample,
  createEmail,
  signIn,
} from "./support/accounts";
import { openApprovalPage } from "./support/assistants";
import { checkPage } from "./support/check-page";

const VARIANTS = [
  { colorScheme: "light", width: 1440, height: 900 },
  { colorScheme: "dark", width: 1440, height: 900 },
  { colorScheme: "light", width: 390, height: 844 },
  { colorScheme: "dark", width: 390, height: 844 },
] as const;

const PUBLIC_PAGES = [
  ...Object.values(publicPages).map(
    ({ address }) => address,
  ),
  websitePages.publicGuide("claude"),
  websitePages.publicGuide("codex"),
  websitePages.signIn,
  websitePages.connectionProblem,
  "/no-such-page",
];

const PAGES_OF_AN_ACCOUNT = [
  websitePages.home,
  websitePages.search,
  websitePages.aboutYou,
  websitePages.connections,
  websitePages.connectionGuide("claude"),
  websitePages.connectionGuide("chatgpt"),
  websitePages.connectionGuide("claude-code"),
  websitePages.import,
  websitePages.activity,
  websitePages.settings,
];

type SignedInState = Awaited<
  ReturnType<BrowserContext["storageState"]>
>;

/** An account with the example, one for each worker. */
let state: SignedInState;

test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  const email = createEmail("pages");
  await signIn(page, email);
  await addExample(email);
  state = await page.context().storageState();
  await page.context().close();
});

const openContext = async (
  browser: Browser,
  { colorScheme, width, height }: (typeof VARIANTS)[number],
  storageState?: SignedInState,
) => {
  const context = await browser.newContext({
    colorScheme,
    viewport: { width, height },
    // Things that move are checked where they come to rest.
    reducedMotion: "reduce",
    ...(storageState && { storageState }),
  });
  // Without a choice, every device gets the dark colours.
  await context.addInitScript(
    (theme) => localStorage.setItem("theme", theme),
    colorScheme,
  );
  return context;
};

for (const variant of VARIANTS) {
  const variantName = `${variant.colorScheme}, ${variant.width} pixels`;

  test(`public pages: ${variantName}`, async ({
    browser,
  }) => {
    const context = await openContext(browser, variant);
    const page = await context.newPage();
    for (const address of PUBLIC_PAGES) {
      await page.goto(address);
      await checkPage(page, address);
    }
    await context.close();
  });

  test(`pages of an account: ${variantName}`, async ({
    browser,
  }) => {
    const context = await openContext(
      browser,
      variant,
      state,
    );
    const page = await context.newPage();
    const waitUntilLoaded = () =>
      expect(
        page.locator("[data-slot=skeleton]"),
      ).toHaveCount(0);
    for (const address of PAGES_OF_AN_ACCOUNT) {
      await page.goto(address);
      await waitUntilLoaded();
      await checkPage(page, address);
    }

    await page.goto(websitePages.home);
    await page
      .getByRole("main")
      .getByRole("link", { name: "Court Booking App" })
      .click();
    await page.waitForURL("**/projects/*");
    await waitUntilLoaded();
    await checkPage(page, "a project");

    // A menu and a dialog lie on top of the page.
    await page
      .getByRole("button", { name: "More actions" })
      .first()
      .click();
    await checkPage(page, "a menu");
    await page
      .getByRole("menuitem", { name: "Delete for good" })
      .click();
    await waitUntilLoaded();
    await checkPage(page, "a dialog");

    await openApprovalPage(page, "Claude");
    await expect(
      page.getByRole("heading", { name: "Connect Claude" }),
    ).toBeVisible();
    await checkPage(page, "the approval page");
    await context.close();
  });
}
