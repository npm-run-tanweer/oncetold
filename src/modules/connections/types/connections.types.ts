export type ConnectionKind = "assistant" | "session_key";

export type AccessLevel = "read" | "read_and_save";

export interface SpaceAccess {
  spaceId: string;
  level: AccessLevel;
}

export interface Connection {
  id: string;
  kind: ConnectionKind;
  label: string;
  /** The app behind an assistant's connection. */
  clientId: string | null;
  createdAt: string;
  lastUsedAt: string | null;
  spaces: SpaceAccess[];
}

export interface NewSessionKey {
  /** Shown once. It can't be read again later. */
  key: string;
  connection: Connection;
}
