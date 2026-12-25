import { AxeBuilder } from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

const ACCESSIBILITY_RULES = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
];

/**
 * What holds for every page: people with a screen reader
 * can use it, nothing is cut off, and the design is flat.
 */
export async function checkPage(
  page: Page,
  name: string,
): Promise<void> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(ACCESSIBILITY_RULES)
    .analyze();
  expect
    .soft(
      violations.map(({ id, nodes }) => ({
        rule: id,
        elements: nodes.map(
          ({ target, failureSummary }) =>
            `${target.join(" ")}: ${failureSummary}`,
        ),
      })),
      `${name}: accessibility`,
    )
    .toEqual([]);
  expect
    .soft(
      await page.evaluate(findOverflow),
      `${name}: wider than the screen`,
    )
    .toEqual([]);
  expect
    .soft(
      await page.evaluate(findShadowsAndGradients),
      `${name}: shadows and gradients`,
    )
    .toEqual([]);
}

/** Runs in the browser. */
function findOverflow(): string[] {
  const { clientWidth, scrollWidth } =
    document.documentElement;
  return scrollWidth > clientWidth
    ? [`${scrollWidth} pixels on ${clientWidth}`]
    : [];
}

/** Runs in the browser. */
function findShadowsAndGradients(): string[] {
  const findings = new Set<string>();
  for (const element of document.querySelectorAll("*")) {
    for (const part of ["", "::before", "::after"]) {
      const style = getComputedStyle(element, part || null);
      if (
        [style.boxShadow, style.textShadow].some(
          (value) => value && value !== "none",
        ) ||
        style.filter.includes("shadow") ||
        [
          style.backgroundImage,
          style.maskImage,
          style.borderImageSource,
        ].some((value) => value.includes("gradient")) ||
        /gradient$/i.test(element.tagName)
      ) {
        findings.add(
          `${element.tagName}${part} ${element.getAttribute("class")}`,
        );
      }
    }
  }
  return [...findings];
}
