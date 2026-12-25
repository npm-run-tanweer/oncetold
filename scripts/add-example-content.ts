/**
 * Fills an account on this computer with a made-up example:
 *
 *   bun run example you@example.com
 *
 * The person has to have signed in once.
 */
import { readEnvironment } from "@/configuration/environment";
import {
  COLLECTION_NAMES,
  type ActivityDocument,
  type ConnectionDocument,
  type ConnectionSpaceDocument,
  type FactDocument,
  type ProjectDocument,
} from "@/database/collections";
import { connectMongo } from "@/database/create-database";
import { DatabaseGateway } from "@/database/database-gateway";
import type { FactKind } from "@/modules/facts/types/facts.types";
import { createModules } from "@/server/create-modules";

import { loadEnvironmentFile } from "./environment-file";
import {
  exampleConnections,
  examplePersonFacts,
  exampleProjects,
  exampleReadings,
  type ExampleFact,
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

const { client, database } = await connectMongo(
  environment.mongodb.uri,
  environment.mongodb.databaseName,
);
const gateway = new DatabaseGateway(client, database);
const modules = createModules({ gateway, database });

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
  process.stdout.write(
    `The example is in the account of ${email}.\n`,
  );
} finally {
  await gateway.close();
}

async function findPerson(address: string): Promise<string> {
  const user = await database
    .collection<{ id?: string; _id?: unknown }>("user")
    .findOne({ email: address });
  const id = user?.id ?? (user?._id ? String(user._id) : null);
  if (!id) {
    throw new Error(
      `There is no account for ${address}. Sign in on the website first.`,
    );
  }
  return id;
}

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
  const connectionsCol =
    database.collection<ConnectionDocument>(
      COLLECTION_NAMES.connections,
    );
  const spacesCol =
    database.collection<ConnectionSpaceDocument>(
      COLLECTION_NAMES.connectionSpaces,
    );
  for (const connection of exampleConnections) {
    const id = createConnectionId(
      personId,
      connection.label,
    );
    await connectionsCol.updateOne(
      { _id: id },
      {
        $setOnInsert: {
          _id: id,
          personId,
          kind: "assistant",
          label: connection.label,
          clientId: null,
          keyHash: null,
          createdAt: createMoment(connection.daysAgo),
          lastUsedAt: createMoment(0),
        },
      },
      { upsert: true },
    );
    for (const {
      space,
      isOpenForSaving,
    } of connection.spaces) {
      const spaceId = readSpaceId(spaceIds, space);
      await spacesCol.updateOne(
        { _id: `${id}:${spaceId}` },
        {
          $setOnInsert: {
            _id: `${id}:${spaceId}`,
            connectionId: id,
            spaceId,
            canSave: isOpenForSaving,
          },
        },
        { upsert: true },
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

async function saveFacts(
  personId: string,
  place: { project: string } | { space: string },
  facts: (ExampleFact & { isAboutPerson?: boolean })[],
) {
  const factsCol = database.collection<FactDocument>(
    COLLECTION_NAMES.facts,
  );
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
    await factsCol.updateOne(
      { _id: result.factId },
      {
        $set: {
          createdAt: moment,
          pinned: fact.isPinned === true,
        },
      },
    );
    if (replacedId) {
      await factsCol.updateOne(
        { _id: replacedId },
        { $set: { endedAt: moment } },
      );
    }
  }
}

async function addReadings(personId: string) {
  const projects = await database
    .collection<ProjectDocument>(COLLECTION_NAMES.projects)
    .find({ mergedInto: null })
    .toArray();
  const activityCol =
    database.collection<ActivityDocument>(
      COLLECTION_NAMES.activity,
    );
  for (const [daysAgo, sources] of exampleReadings) {
    for (const source of sources) {
      const project =
        projects[
          Math.floor(Math.random() * projects.length)
        ];
      if (!project) continue;
      await gateway.runAs(
        { kind: "person", personId },
        async (transaction) => {
          const sequence =
            await transaction.nextSequence("activity");
          await activityCol.insertOne({
            _id: String(sequence),
            sequence,
            at: createMoment(daysAgo + Math.random() / 3),
            personId,
            spaceId: project.spaceId,
            projectId: project._id,
            sourceLabel: source,
            action: "read",
            itemCount: 6,
            outcome: "ok",
          });
        },
      );
    }
  }
}

function createMoment(daysAgo: number): Date {
  return new Date(Date.now() - daysAgo * 86_400_000);
}
