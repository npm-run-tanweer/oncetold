import { Binary, type Db } from "mongodb";

import { COLLECTION_NAMES } from "@/database/collections";

export const ANA = {
  kind: "person",
  personId: "u_ana",
} as const;
export const BEN = {
  kind: "person",
  personId: "u_ben",
} as const;
export const CLAUDE = {
  kind: "connection",
  connectionId: "c_claude",
} as const;
export const GROK = {
  kind: "connection",
  connectionId: "c_grok",
} as const;

/** Wipes all collections before seeding fresh test data. */
export async function removeContent(
  database: Db,
): Promise<void> {
  const collections = await database
    .listCollections()
    .toArray();
  await Promise.all(
    collections.map((collection) =>
      database.collection(collection.name).deleteMany({}),
    ),
  );
}

/** Seeds two people, three spaces, two projects and four facts. */
export async function addSampleContent(
  database: Db,
): Promise<void> {
  const now = new Date();
  await database.collection("user").insertMany([
    {
      _id: "u_ana" as never,
      id: "u_ana",
      name: "Ana",
      email: "ana@example.com",
      emailVerified: true,
      timeZone: "Asia/Kolkata",
      time_zone: "Asia/Kolkata",
      createdAt: now,
      updatedAt: now,
    },
    {
      _id: "u_ben" as never,
      id: "u_ben",
      name: "Ben",
      email: "ben@example.com",
      emailVerified: true,
      timeZone: "UTC",
      time_zone: "UTC",
      createdAt: now,
      updatedAt: now,
    },
  ]);

  await database
    .collection(COLLECTION_NAMES.spaces)
    .insertMany([
      {
        _id: "s_work" as never,
        ownerId: "u_ana",
        name: "Work",
        nameLower: "work",
        createdAt: now,
      },
      {
        _id: "s_home" as never,
        ownerId: "u_ana",
        name: "Home",
        nameLower: "home",
        createdAt: now,
      },
      {
        _id: "s_ben" as never,
        ownerId: "u_ben",
        name: "Ben",
        nameLower: "ben",
        createdAt: now,
      },
    ]);

  await database
    .collection(COLLECTION_NAMES.projects)
    .insertMany([
      {
        _id: "p_app" as never,
        spaceId: "s_work",
        description: "",
        createdAt: now,
        archivedAt: null,
        mergedInto: null,
      },
      {
        _id: "p_trip" as never,
        spaceId: "s_home",
        description: "",
        createdAt: now,
        archivedAt: null,
        mergedInto: null,
      },
      {
        _id: "p_ben" as never,
        spaceId: "s_ben",
        description: "",
        createdAt: now,
        archivedAt: null,
        mergedInto: null,
      },
    ]);

  await database
    .collection(COLLECTION_NAMES.projectNames)
    .insertMany([
      {
        _id: "s_work:court booking app" as never,
        spaceId: "s_work",
        nameKey: "court booking app",
        label: "Court Booking App",
        projectId: "p_app",
        isMain: true,
      },
      {
        _id: "s_home:goa trip" as never,
        spaceId: "s_home",
        nameKey: "goa trip",
        label: "Goa Trip",
        projectId: "p_trip",
        isMain: true,
      },
      {
        _id: "s_ben:ben project" as never,
        spaceId: "s_ben",
        nameKey: "ben project",
        label: "Ben Project",
        projectId: "p_ben",
        isMain: true,
      },
    ]);

  await database
    .collection(COLLECTION_NAMES.connections)
    .insertMany([
      {
        _id: "c_claude" as never,
        personId: "u_ana",
        kind: "assistant",
        label: "Claude",
        clientId: null,
        keyHash: null,
        createdAt: now,
        lastUsedAt: null,
      },
      {
        _id: "c_grok" as never,
        personId: "u_ana",
        kind: "assistant",
        label: "Grok",
        clientId: null,
        keyHash: null,
        createdAt: now,
        lastUsedAt: null,
      },
      {
        _id: "c_key" as never,
        personId: "u_ana",
        kind: "session_key",
        label: "Claude Code",
        clientId: null,
        keyHash: new Binary(Buffer.from([1])),
        createdAt: now,
        lastUsedAt: null,
      },
    ]);

  await database
    .collection(COLLECTION_NAMES.connectionSpaces)
    .insertMany([
      {
        _id: "c_claude:s_work" as never,
        connectionId: "c_claude",
        spaceId: "s_work",
        canSave: true,
      },
      {
        _id: "c_grok:s_work" as never,
        connectionId: "c_grok",
        spaceId: "s_work",
        canSave: false,
      },
      {
        _id: "c_key:s_work" as never,
        connectionId: "c_key",
        spaceId: "s_work",
        canSave: false,
      },
    ]);

  await database
    .collection(COLLECTION_NAMES.facts)
    .insertMany([
      {
        _id: "f_launch" as never,
        spaceId: "s_work",
        subjectKey: "project:p_app",
        projectId: "p_app",
        aboutPerson: null,
        kind: "decision",
        body: "Launch is on 12 April 2027",
        bodyKey: "launch is on 12 april 2027",
        words: ["launch", "april", "2027"],
        pinned: false,
        savedBy: "u_ana",
        savedVia: "c_claude",
        sourceLabel: "Claude",
        createdAt: now,
        endedAt: null,
        endedReason: null,
        replacedBy: null,
        endedBy: null,
        endedLabel: null,
      },
      {
        _id: "f_preference" as never,
        spaceId: "s_work",
        subjectKey: "person:u_ana",
        projectId: null,
        aboutPerson: "u_ana",
        kind: "preference",
        body: "Prefers short answers",
        bodyKey: "prefers short answers",
        words: ["prefers", "short", "answers"],
        pinned: false,
        savedBy: "u_ana",
        savedVia: "c_claude",
        sourceLabel: "Claude",
        createdAt: now,
        endedAt: null,
        endedReason: null,
        replacedBy: null,
        endedBy: null,
        endedLabel: null,
      },
      {
        _id: "f_trip" as never,
        spaceId: "s_home",
        subjectKey: "project:p_trip",
        projectId: "p_trip",
        aboutPerson: null,
        kind: "status",
        body: "Flights booked",
        bodyKey: "flights booked",
        words: ["flights", "booked"],
        pinned: false,
        savedBy: "u_ana",
        savedVia: null,
        sourceLabel: "Website",
        createdAt: now,
        endedAt: null,
        endedReason: null,
        replacedBy: null,
        endedBy: null,
        endedLabel: null,
      },
      {
        _id: "f_ben" as never,
        spaceId: "s_ben",
        subjectKey: "project:p_ben",
        projectId: "p_ben",
        aboutPerson: null,
        kind: "status",
        body: "Ben private fact",
        bodyKey: "ben private fact",
        words: ["ben", "private", "fact"],
        pinned: false,
        savedBy: "u_ben",
        savedVia: null,
        sourceLabel: "Website",
        createdAt: now,
        endedAt: null,
        endedReason: null,
        replacedBy: null,
        endedBy: null,
        endedLabel: null,
      },
    ]);
}
