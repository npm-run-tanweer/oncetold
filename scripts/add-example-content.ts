/**
 * Fills an account on this computer with a made-up example,
 * to see the website with something on it:
 *
 *   bun run example you@example.com
 *
 * The person has to have signed in once.
 */
import { Pool } from "pg";

import { readEnvironment } from "@/configuration/environment";
import { createDatabase } from "@/database/create-database";
import { DatabaseGateway } from "@/database/database-gateway";
import type { FactKind } from "@/modules/facts/types/facts.types";
import { createModules } from "@/server/create-modules";

import { loadEnvironmentFile } from "./environment-file";
import {
  exampleConnections,
  exampleProjects,
  exampleReadings,
  type ExampleFact,
  examplePersonFacts,
} from "./example-content";

loadEnvironmentFile();
const environment = readEnvironment();
if (!environment.isOnThisComputer) {
  throw new Error(
    "The example is only for a copy on your own computer.",
  );
}
const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  throw new Error(
    "Name the account: bun run example you@example.com",
  );
}

const owner = new Pool({
  connectionString: process.env.DATABASE_OWNER_URL,
});
const gateway = new DatabaseGateway(
  createDatabase(environment.databaseUrls.website),
  createDatabase(environment.databaseUrls.connector),
);
const modules = createModules({
  gateway,
  signInPool: owner,
});

try {
  const personId = await findPerson(email);
  const spaceIds = await createSpaces(personId);
  await createConnections(personId, spaceIds);
  for (const project of exampleProjects) {
    const spaceId = readSpaceId(spaceIds, project.space);
    const creation =
      await modules.projects.projectsService.createProject(
        personId,
        spaceId,
        project,
        true,
      );
    if (creation.status === "similar_exists") continue;
    await saveFacts(
      personId,
      { project: creation.project.id },
      project.facts,
    );
  }
  for (const { space, facts } of examplePersonFacts) {
    await saveFacts(
      personId,
      { space: readSpaceId(spaceIds, space) },
      facts.map((fact) => ({
        ...fact,
        isAboutPerson: true,
      })),
    );
  }
  await addReadings(personId);
  await sortActivity(personId);
  process.stdout.write(
    `The example is in the account of ${email}.\n`,
  );
} finally {
  await gateway.close();
  await owner.end();
}

async function findPerson(address: string) {
  const { rows } = await owner.query<{ id: string }>(
    `select id from auth."user" where email = $1`,
    [address],
  );
  const person = rows[0];
  if (!person) {
    throw new Error(
      `There is no account for ${address}. Sign in on the website first.`,
    );
  }
  return person.id;
}

/** Spaces by name. The first one is there already. */
async function createSpaces(personId: string) {
  const { spacesService } = modules.spaces;
  const existing = await spacesService.listSpaces(personId);
  const spaceIds = new Map(
    existing.map(({ name, id }) => [name, id]),
  );
  const names = new Set(
    exampleProjects.map((project) => project.space),
  );
  for (const name of names) {
    if (spaceIds.has(name)) continue;
    const space = await spacesService.createSpace(
      personId,
      name,
    );
    spaceIds.set(name, space.id);
  }
  return spaceIds;
}

function readSpaceId(
  spaceIds: Map<string, string>,
  name: string,
): string {
  const spaceId = spaceIds.get(name);
  if (!spaceId) {
    throw new Error(`The example has no space "${name}".`);
  }
  return spaceId;
}

async function createConnections(
  personId: string,
  spaceIds: Map<string, string>,
) {
  for (const connection of exampleConnections) {
    const id = createConnectionId(
      personId,
      connection.label,
    );
    await owner.query(
      `insert into content.connections
         (id, person_id, kind, label, created_at, last_used_at)
       values ($1, $2, 'assistant', $3, $4, $5)
       on conflict (id) do nothing`,
      [
        id,
        personId,
        connection.label,
        createMoment(connection.daysAgo),
        createMoment(0),
      ],
    );
    for (const {
      space,
      isOpenForSaving,
    } of connection.spaces) {
      await owner.query(
        `insert into content.connection_spaces
         values ($1, $2, $3) on conflict do nothing`,
        [id, readSpaceId(spaceIds, space), isOpenForSaving],
      );
    }
  }
}

function createConnectionId(
  personId: string,
  label: string,
): string {
  return `example-${label}-${personId}`;
}

/**
 * Saves through the same service as the assistants do, and
 * then sets the dates back.
 */
async function saveFacts(
  personId: string,
  place: { project: string } | { space: string },
  facts: (ExampleFact & { isAboutPerson?: boolean })[],
) {
  const savedIds = new Map<string, string>();
  for (const fact of facts) {
    const replacedId = savedIds.get(fact.replaces ?? "");
    const outcome =
      await modules.facts.factSavingService.saveFacts(
        fact.source === "Website"
          ? { kind: "person", personId }
          : {
              kind: "connection",
              connectionId: createConnectionId(
                personId,
                fact.source,
              ),
            },
        {
          ...place,
          facts: [
            {
              text: fact.text,
              kind: fact.kind as FactKind,
              isAboutPerson: fact.isAboutPerson,
              ...(replacedId && { replaces: [replacedId] }),
            },
          ],
        },
      );
    const result =
      outcome.status === "done" && outcome.results[0];
    if (!result || result.status === "refused") {
      throw new Error(
        `Not saved: ${fact.text} ${JSON.stringify(outcome)}`,
      );
    }
    savedIds.set(fact.text, result.factId);
    if (result.status === "already_known") continue;
    const moment = createMoment(fact.daysAgo);
    await owner.query(
      `update content.facts
          set created_at = $2, pinned = $3 where id = $1`,
      [result.factId, moment, fact.isPinned === true],
    );
    if (replacedId) {
      await owner.query(
        `update content.facts set ended_at = $2 where id = $1`,
        [replacedId, moment],
      );
    }
    await owner.query(
      `update content.activity set at = $1
        where id = (select max(id) from content.activity
                     where person_id = $2)`,
      [moment, personId],
    );
  }
}

/** What the assistants have looked up in the last weeks. */
async function addReadings(personId: string) {
  for (const [daysAgo, sources] of exampleReadings) {
    for (const source of sources) {
      await owner.query(
        `insert into content.activity
           (at, person_id, space_id, project_id, source_label, action, item_count, outcome)
         select $1, $2, projects.space_id, projects.id, $3, 'read', 6, 'ok'
           from content.projects
           join content.connection_spaces as access
             on access.space_id = projects.space_id
           join content.connections
             on connections.id = access.connection_id
          where connections.person_id = $2
            and connections.label = $3
          order by random() limit 1`,
        [
          createMoment(daysAgo + Math.random() / 3),
          personId,
          source,
        ],
      );
    }
  }
}

/** The website lists activity by id, the newest first. */
async function sortActivity(personId: string) {
  await owner.query(
    `with sorted as (
       delete from content.activity where person_id = $1 returning *
     )
     insert into content.activity
       (at, person_id, space_id, project_id, source_label, action, item_count, outcome)
     select at, person_id, space_id, project_id, source_label, action, item_count, outcome
       from sorted order by at`,
    [personId],
  );
}

function createMoment(daysAgo: number): Date {
  return new Date(Date.now() - daysAgo * 86_400_000);
}
