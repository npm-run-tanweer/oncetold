import {
  formatDate,
  formatDateAndTime,
} from "@/common/format-dates";
import { product } from "@/configuration/product";
import { describeFact } from "@/modules/facts/helpers/describe-fact";
import type { Fact } from "@/modules/facts/types/facts.types";
import { SUMMARY_HEADINGS } from "@/modules/summaries/domain/summary-sections";

import type { AccountExport } from "../types/accounts.types";

type ExportedSpace = AccountExport["spaces"][number];
type ExportedProject = ExportedSpace["projects"][number];

/** The download as a document that people can read. */
export function writeExportAsMarkdown(
  accountExport: AccountExport,
): string {
  const { exportedAt, timeZone, spaces } = accountExport;
  return `${[
    `# ${product.name}`,
    `Downloaded on ${formatDateAndTime(exportedAt, timeZone)}.`,
    ...spaces.flatMap((space) =>
      writeSpace(space, timeZone),
    ),
  ].join("\n\n")}\n`;
}

function writeSpace(
  space: ExportedSpace,
  timeZone: string,
): string[] {
  return [
    `## ${escapeMarkdown(space.name)}`,
    ...(space.factsAboutPerson.length > 0
      ? [
          "### About you",
          ...writeFacts(space.factsAboutPerson, timeZone),
        ]
      : []),
    ...space.projects.flatMap((project) =>
      writeProject(project, timeZone),
    ),
  ];
}

function writeProject(
  project: ExportedProject,
  timeZone: string,
): string[] {
  const details = [
    project.nicknames.length > 0
      ? `Also called: ${project.nicknames.map((nickname) => escapeMarkdown(nickname)).join(", ")}.`
      : "",
    project.archivedAt
      ? `Archived on ${formatDate(project.archivedAt, timeZone)}.`
      : "",
  ].filter(Boolean);
  return [
    `### ${escapeMarkdown(project.name)}`,
    escapeMarkdown(project.description),
    details.join(" "),
    ...writeFacts(project.facts, timeZone),
  ].filter(Boolean);
}

function writeFacts(
  facts: Fact[],
  timeZone: string,
): string[] {
  const currentFacts = facts.filter(
    (fact) => !fact.endedAt,
  );
  const history = facts.filter((fact) => fact.endedAt);
  const sections = [
    ...SUMMARY_HEADINGS.map(({ kind, heading }) => ({
      heading,
      facts: currentFacts.filter(
        (fact) => fact.kind === kind,
      ),
    })),
    { heading: "History", facts: history },
  ];
  return sections.flatMap((section) =>
    section.facts.length > 0
      ? [
          `**${section.heading}**`,
          writeFactLines(section.facts, timeZone),
        ]
      : [],
  );
}

function writeFactLines(
  facts: Fact[],
  timeZone: string,
): string {
  return facts
    .map((fact) =>
      describeFact(
        { ...fact, text: escapeMarkdown(fact.text) },
        { timeZone, hasIdentifiers: false },
      ),
    )
    .join("\n");
}

function escapeMarkdown(text: string): string {
  return text.replaceAll(
    /[\\`*_[\]<>#|]/g,
    String.raw`\$&`,
  );
}
