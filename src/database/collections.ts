import type { Binary } from "mongodb";

import type {
  ActivityAction,
  ActivityOutcome,
} from "@/modules/activity/types/activity.types";
import type { ConnectionKind } from "@/modules/connections/types/connections.types";
import type {
  FactEndedReason,
  FactKind,
} from "@/modules/facts/types/facts.types";

export const COLLECTION_NAMES = {
  spaces: "spaces",
  projects: "projects",
  projectNames: "project_names",
  connections: "connections",
  connectionSpaces: "connection_spaces",
  facts: "facts",
  lookAlikes: "look_alikes",
  activity: "activity",
  uptimeMinutes: "uptime_minutes",
  counters: "counters",
} as const;

export interface SpaceDocument {
  _id: string;
  ownerId: string;
  name: string;
  nameLower: string;
  createdAt: Date;
}

export interface ProjectDocument {
  _id: string;
  spaceId: string;
  description: string;
  createdAt: Date;
  archivedAt: Date | null;
  mergedInto: string | null;
}

export interface ProjectNameDocument {
  _id: string;
  spaceId: string;
  nameKey: string;
  label: string;
  projectId: string;
  isMain: boolean;
}

export interface ConnectionDocument {
  _id: string;
  personId: string;
  kind: ConnectionKind;
  label: string;
  clientId: string | null;
  keyHash: Binary | Buffer | null;
  createdAt: Date;
  lastUsedAt: Date | null;
}

export interface ConnectionSpaceDocument {
  _id: string;
  connectionId: string;
  spaceId: string;
  canSave: boolean;
}

export interface FactDocument {
  _id: string;
  spaceId: string;
  subjectKey: string;
  projectId: string | null;
  aboutPerson: string | null;
  kind: FactKind;
  body: string;
  bodyKey: string;
  words: string[];
  pinned: boolean;
  savedBy: string | null;
  savedVia: string | null;
  sourceLabel: string;
  createdAt: Date;
  endedAt: Date | null;
  endedReason: FactEndedReason | null;
  replacedBy: string | null;
  endedBy: string | null;
  endedLabel: string | null;
}

export interface LookAlikeDocument {
  _id: string;
  newId: string;
  oldId: string;
  keptAt: Date | null;
}

export interface ActivityDocument {
  _id: string;
  sequence: number;
  at: Date;
  personId: string;
  spaceId: string | null;
  projectId: string | null;
  sourceLabel: string;
  action: ActivityAction;
  itemCount: number;
  outcome: ActivityOutcome;
}

export interface UptimeMinuteDocument {
  _id: Date;
}

export interface CounterDocument {
  _id: string;
  sequence: number;
}
