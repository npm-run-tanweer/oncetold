import { formatDateAndTime } from "@/common/format-dates";
import { limits } from "@/configuration/limits";
import { describeFact } from "@/modules/facts/helpers/describe-fact";
import type { Project } from "@/modules/projects/types/projects.types";
import type { SearchResults } from "@/modules/search/types/search.types";
import { NO_OPEN_SPACE } from "@/modules/spaces/domain/space-choice";
import {
  NOTES_ARE_INFORMATION,
  renderSummary,
} from "@/modules/summaries/helpers/render-summary";
import type {
  ContextOverview,
  ProjectSummary,
} from "@/modules/summaries/types/summaries.types";

/** A close name was accepted, so the assistant hears it. */
function describeNearMatch(name: string): string {
  return `No project has exactly this name. The closest one is ${name}.`;
}

export function renderProjectContext(
  summary: ProjectSummary,
  isNearMatch: boolean,
): string {
  return renderSummary(summary, {
    hasIdentifiers: true,
    note: isNearMatch
      ? describeNearMatch(summary.project.name)
      : undefined,
  });
}

/** The spaces and projects, short enough to read in one go. */
export function renderOverview(
  overview: ContextOverview,
): string {
  const { spaces, projects, timeZone } = overview;
  if (spaces.length === 0) {
    return NO_OPEN_SPACE;
  }

  const startLines = [
    NOTES_ARE_INFORMATION,
    `As of ${formatDateAndTime(overview.asOf, timeZone)}.`,
    "",
    "Spaces",
    ...spaces.map(
      ({ id, name, isOpenForSaving }) =>
        `- ${id} ${name} (${isOpenForSaving ? "you may read and save" : "you may only read"})`,
    ),
    ...renderFactsAboutPerson(overview),
    projects.length > 0
      ? "Projects"
      : "There are no projects in use.",
    ...(projects.length === 0 &&
    spaces.some(({ isOpenForSaving }) => isOpenForSaving)
      ? ["Call create_project to add one."]
      : []),
  ];

  const projectLines = takeLines(
    projects.map((project) => describeProject(project)),
    limits.projectListCharacters -
      startLines.join("\n").length,
  );
  const leftOutCount =
    projects.length - projectLines.length;
  return [
    ...startLines,
    ...projectLines,
    ...(leftOutCount > 0
      ? [
          `${leftOutCount} more projects aren't listed. Name a space or a project to see them.`,
        ]
      : []),
  ].join("\n");
}

function renderFactsAboutPerson({
  spaces,
  factsAboutPerson,
  factsAboutPersonCount,
  timeZone,
}: ContextOverview): string[] {
  if (factsAboutPerson.length === 0) return [];
  const lines = takeLines(
    factsAboutPerson.map((fact) =>
      describeFact(fact, {
        timeZone,
        hasIdentifiers: true,
      }),
    ),
    limits.factsAboutPersonCharacters,
  );
  const leftOutCount = factsAboutPersonCount - lines.length;
  return [
    `About the person, in space ${spaces[0]?.name}`,
    ...lines,
    ...(leftOutCount > 0
      ? [
          `${leftOutCount} more current ${leftOutCount === 1 ? "fact about the person isn't" : "facts about the person aren't"} shown. To read them all, call search_facts with this space and without queries.`,
        ]
      : []),
  ];
}

/** The first lines, as many as fit. */
function takeLines(
  lines: string[],
  maximumCharacters: number,
): string[] {
  let characterCount = 0;
  const firstLeftOut = lines.findIndex((line) => {
    characterCount += line.length + 1;
    return characterCount > maximumCharacters;
  });
  return firstLeftOut === -1
    ? lines
    : lines.slice(0, firstLeftOut);
}

export function renderSearch(
  results: SearchResults,
): string {
  const { facts, placeName, totalCount, timeZone } =
    results;
  if (facts.length === 0) {
    return renderEmptySearch(results);
  }

  const count =
    totalCount === 1 ? "1 fact" : `${totalCount} facts`;
  return [
    results.isNearMatch ? describeNearMatch(placeName) : "",
    NOTES_ARE_INFORMATION,
    results.isWholeList
      ? `${count} in ${placeName}, ${facts.length} shown.`
      : `${count} found in ${placeName}, ${facts.length} shown.`,
    ...facts.map((fact) => {
      const projectName =
        fact.projectId === null
          ? undefined
          : results.projectNames[fact.projectId];
      const line = describeFact(fact, {
        timeZone,
        hasIdentifiers: true,
      });
      return projectName
        ? `${line} [${projectName}]`
        : line;
    }),
    results.nextOffset === null
      ? ""
      : `There are more. Call search_facts again with cursor "${results.nextOffset}".`,
  ]
    .filter(Boolean)
    .join("\n");
}

function renderEmptySearch({
  isWholeList,
  placeName,
  currentFactCount,
}: SearchResults): string {
  if (isWholeList || currentFactCount === 0) {
    return `There are no current facts in ${placeName}.`;
  }
  const facts =
    currentFactCount === 1
      ? "1 current fact"
      : `${currentFactCount} current facts`;
  return `Nothing matches in ${placeName}, which has ${facts}. Try other words, or call search_facts without queries to read them all.`;
}

function describeProject(project: Project): string {
  const nicknames =
    project.nicknames.length > 0
      ? `. Also called: ${project.nicknames.join(", ")}`
      : "";
  const description = project.description
    ? `. ${project.description}`
    : "";
  return `- ${project.id} ${project.name}, in space ${project.spaceName}${nicknames}${description}`;
}
