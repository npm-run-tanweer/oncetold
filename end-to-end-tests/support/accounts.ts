import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

import type { Page } from "@playwright/test";
import { Pool } from "pg";

import { websitePages } from "@/configuration/website-pages";

import { serviceSettings } from "./service";

const runProgram = promisify(execFile);

/** An address that nobody has used before. */
export function createEmail(name: string): string {
  return `${name}-${randomUUID()}@example.com`;
}

/** Signs in the way a person does. */
export async function signIn(
  page: Page,
  email: string,
): Promise<void> {
  await page.goto(websitePages.signIn);
  await enterEmailAndCode(page, email);
  await page.waitForURL(`**${websitePages.home}`);
}

export async function enterEmailAndCode(
  page: Page,
  email: string,
): Promise<void> {
  await page
    .getByLabel("Email", { exact: true })
    .fill(email);
  await page
    .getByRole("button", { name: "Send me a code" })
    .click();
  await enterCode(page, email, "Sign in");
}

export async function enterCode(
  page: Page,
  email: string,
  submitLabel: string,
): Promise<void> {
  // The field appears once the email is on its way.
  const field = page.getByLabel("Code", { exact: true });
  await field.waitFor();
  await field.fill(await readCode(email));
  await page
    .getByRole("button", { name: submitLabel })
    .click();
}

/** Without an email server, emails are kept as files. */
export async function readCode(
  email: string,
): Promise<string> {
  const file = path.join(
    ".local",
    "emails",
    `${encodeURIComponent(email)}.txt`,
  );
  const code = /\b\d{6}\b/.exec(
    await readFile(file, "utf8"),
  );
  await rm(file);
  if (!code) throw new Error(`No code in ${file}.`);
  return code[0];
}

/** Lets a sign-in look as if it was two days ago. */
export async function ageSignIn(
  email: string,
): Promise<void> {
  const owner = new Pool({
    connectionString: serviceSettings.DATABASE_OWNER_URL,
  });
  await owner.query(
    `update auth.session
        set "createdAt" = now() - interval '2 days'
      where "userId" =
            (select id from auth."user" where email = $1)`,
    [email],
  );
  await owner.end();
}

/** The same content as "bun run example". */
export async function addExample(
  email: string,
): Promise<void> {
  await runProgram(
    "bun",
    ["scripts/add-example-content.ts", email],
    { env: { ...process.env, ...serviceSettings } },
  );
}
