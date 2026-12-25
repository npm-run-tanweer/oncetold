import type {
  AccessLevel,
  SpaceAccess,
} from "@/modules/connections/types/connections.types";

export type AccessChoice = AccessLevel | "none";

/** What may be opened, by the id of the space. */
export type AccessChoices = Record<string, AccessChoice>;

interface NamedSpace {
  id: string;
  name: string;
}

export function createAccessChoices(
  spaces: NamedSpace[],
  access: SpaceAccess[],
): AccessChoices {
  const levels = new Map(
    access.map(({ spaceId, level }) => [spaceId, level]),
  );
  return Object.fromEntries(
    spaces.map(({ id }) => [id, levels.get(id) ?? "none"]),
  );
}

/** With a single space, there is nothing to choose. */
export function createFirstChoices(
  spaces: NamedSpace[],
): AccessChoices {
  const [firstSpace] = spaces;
  return createAccessChoices(
    spaces,
    firstSpace && spaces.length === 1
      ? [{ spaceId: firstSpace.id, level: "read_and_save" }]
      : [],
  );
}

export function listChosenAccess(
  choices: AccessChoices,
): SpaceAccess[] {
  return Object.entries(choices).flatMap(
    ([spaceId, level]) =>
      level === "none" ? [] : { spaceId, level },
  );
}

/** "Reads and saves in Work. Reads Personal." */
export function describeAccess(
  access: SpaceAccess[],
  spaces: NamedSpace[],
): string {
  const listNames = (level: AccessLevel): string =>
    new Intl.ListFormat("en").format(
      spaces
        .filter(({ id }) =>
          access.some(
            (entry) =>
              entry.spaceId === id && entry.level === level,
          ),
        )
        .map(({ name }) => name),
    );
  const savingNames = listNames("read_and_save");
  const readingNames = listNames("read");
  return (
    [
      savingNames && `Reads and saves in ${savingNames}.`,
      readingNames && `Reads ${readingNames}.`,
    ]
      .filter(Boolean)
      .join(" ") || "Can't open any space."
  );
}
