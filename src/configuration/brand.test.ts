import { readFile } from "node:fs/promises";

import { expect, test } from "vitest";

import {
  BRAND_BORDER,
  BRAND_INK,
  BRAND_MARK_QUARTERS,
  BRAND_MARK_TOLD,
  BRAND_PANEL,
  BRAND_PAPER,
  BRAND_VIOLET,
  BRAND_VIOLET_DEEP,
  PICTURE_COLOURS,
} from "./brand";

test("pictures and pages use the same colours", async () => {
  const styles = await readFile(
    "src/app/globals.css",
    "utf8",
  );
  const dark = styles.slice(styles.indexOf(".dark {"));
  for (const [colour, value] of Object.entries(
    PICTURE_COLOURS,
  )) {
    const name = colour.slice("var(".length, -1);
    expect(dark).toContain(`${name}: ${value};`);
  }
  expect(dark).toContain(`--background: ${BRAND_INK};`);
  expect(dark).toContain(`--foreground: ${BRAND_PAPER};`);
  expect(dark).toContain(`--accent: ${BRAND_VIOLET};`);
  expect(dark).toContain(`--accent-panel: ${BRAND_PANEL};`);
  expect(dark).toContain(
    `--accent-border: ${BRAND_BORDER};`,
  );
  expect(styles).toContain(
    `--accent: ${BRAND_VIOLET_DEEP};`,
  );
});

test("the browser tab shows the same logo", async () => {
  const icon = await readFile("src/app/icon.svg", "utf8");
  for (const path of BRAND_MARK_QUARTERS) {
    expect(icon).toContain(path);
  }
  expect(icon).toContain(`d="${BRAND_MARK_TOLD}"`);
});
