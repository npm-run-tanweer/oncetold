import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

import type { Page } from "@playwright/test";

import { websitePages } from "@/configuration/website-pages";
import { connectMongo } from "@/database/create-database";

import { serviceSettings } from "./service";

const runProgram = promisify(execFile);

export function createEmail(name: string): string {
  return `${name}-${randomUUID()}@example.com`;
}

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
  const field = page.getByLabel("Code", { exact: true });
  await field.waitFor();
  await field.fill(await readCode(email));
  await page
    .getByRole("button", { name: submitLabel })
    .click();
}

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

export async function ageSignIn(
  email: string,
): Promise<void> {
  const { client, database } = await connectMongo(
    serviceSettings.MONGODB_URI,
    serviceSettings.MONGODB_DATABASE,
  );
  try {
    const user = await database
      .collection<{ id?: string; _id?: unknown }>("user")
      .findOne({ email });
    const userId =
      user?.id ?? (user?._id ? String(user._id) : null);
    if (!userId) return;
    await database
      .collection("session")
      .updateMany(
        { userId },
        {
          $set: {
            createdAt: new Date(
              Date.now() - 2 * 24 * 60 * 60 * 1000,
            ),
          },
        },
      );
  } finally {
    await client.close();
  }
}

export async function addExample(
  email: string,
): Promise<void> {
  await runProgram(
    "bun",
    ["scripts/add-example-content.ts", email],
    { env: { ...process.env, ...serviceSettings } },
  );
}
