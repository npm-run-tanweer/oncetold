import { createHash, randomBytes } from "node:crypto";

import { ApplicationError } from "@/common/application-error";
import { readCheckedText } from "@/common/checked-text";
import { insertWithNewIdentifier } from "@/common/identifiers";
import { limits } from "@/configuration/limits";
import { product } from "@/configuration/product";
import type {
  DatabaseGateway,
  DatabaseTransaction,
} from "@/database/database-gateway";
import type { SecretDetectionService } from "@/modules/secrets/services/secret-detection.service";

import { chooseFreeLabel } from "../domain/connection-labels";
import type { ConnectionRow } from "../model/connections.model";
import type { ConnectionApprovalsRepository } from "../repository/connection-approvals.repository";
import type {
  ConnectionSpaceRow,
  ConnectionsRepository,
} from "../repository/connections.repository";
import type {
  Connection,
  NewSessionKey,
  SpaceAccess,
} from "../types/connections.types";

const KEY_BYTES = 32;

export class ConnectionsService {
  constructor(
    private readonly gateway: DatabaseGateway,
    private readonly repository: ConnectionsRepository,
    private readonly approvalsRepository: ConnectionApprovalsRepository,
    private readonly secretDetection: SecretDetectionService,
  ) {}

  async listConnections(
    personId: string,
  ): Promise<Connection[]> {
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const rows =
          await this.repository.list(transaction);
        const spaces =
          await this.repository.listSpaces(transaction);
        return rows.map((row) => toConnection(row, spaces));
      },
    );
  }

  /**
   * Connects an app that a person has just approved. The
   * connection is only kept if `confirm` succeeds, which
   * tells the sign-in library about it.
   */
  async connectAssistant<Result>(
    personId: string,
    {
      clientId,
      label,
      spaces,
      connectionId,
    }: {
      clientId: string;
      label: string;
      spaces: SpaceAccess[];
      /** The connection to keep, for the same account. */
      connectionId: string | null;
    },
    confirm: (connectionId: string) => Promise<Result>,
  ): Promise<Result> {
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const row = connectionId
          ? await this.repository.update(
              transaction,
              connectionId,
              { clientId },
            )
          : await this.insertConnection(transaction, {
              personId,
              kind: "assistant",
              label,
              clientId,
              keyHash: null,
            });
        if (row?.kind !== "assistant") {
          throw createConnectionNotFoundError();
        }
        await this.setSpaces(transaction, row, spaces);
        return confirm(row.id);
      },
    );
  }

  async changeAccess(
    personId: string,
    connectionId: string,
    spaces: SpaceAccess[],
  ): Promise<void> {
    await this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const connection = await this.requireConnection(
          transaction,
          connectionId,
        );
        await this.setSpaces(
          transaction,
          connection,
          spaces,
        );
      },
    );
  }

  /** Facts saved so far keep the old name as their source. */
  async renameConnection(
    personId: string,
    connectionId: string,
    requestedLabel: string,
  ): Promise<void> {
    const label = await this.readLabel(requestedLabel);
    await this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const row = await this.repository.update(
          transaction,
          connectionId,
          { label },
        );
        if (!row) throw createConnectionNotFoundError();
      },
    );
  }

  /** The assistant is refused from its next request. */
  async disconnect(
    personId: string,
    connectionId: string,
  ): Promise<void> {
    const removedCount = await this.gateway.runAs(
      { kind: "person", personId },
      (transaction) =>
        this.repository.remove(transaction, connectionId),
    );
    if (removedCount === 0) {
      throw createConnectionNotFoundError();
    }
    await this.approvalsRepository.removeByConnection(
      connectionId,
    );
  }

  /** The key is shown once. Only its hash is stored. */
  async createSessionKey(
    personId: string,
    requestedLabel: string,
    spaceIds: string[],
  ): Promise<NewSessionKey> {
    const label = await this.readLabel(requestedLabel);
    const key =
      product.sessionKeyPrefix +
      randomBytes(KEY_BYTES).toString("base64url");
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const row = await this.insertConnection(
          transaction,
          {
            personId,
            kind: "session_key",
            label,
            clientId: null,
            keyHash: hashKey(key),
          },
        );
        await this.setSpaces(
          transaction,
          row,
          spaceIds.map((spaceId) => ({
            spaceId,
            level: "read",
          })),
        );
        return {
          key,
          connection: await this.requireConnection(
            transaction,
            row.id,
          ),
        };
      },
    );
  }

  async findConnectionIdByKey(
    key: string,
  ): Promise<string | null> {
    return this.gateway.findConnectionIdByKeyHash(
      hashKey(key),
    );
  }

  /**
   * False as soon as the person has disconnected it, or has
   * given the connection to another registration of the app.
   */
  async isConnected(
    connectionId: string,
    clientId: string,
  ): Promise<boolean> {
    return this.gateway.runAs(
      { kind: "connection", connectionId },
      async (transaction) => {
        const actor = await this.repository.findActor(
          transaction,
          connectionId,
        );
        return (
          actor !== undefined && actor.clientId === clientId
        );
      },
    );
  }

  private async insertConnection(
    transaction: DatabaseTransaction,
    connection: Omit<
      Parameters<ConnectionsRepository["insert"]>[1],
      "id"
    >,
  ): Promise<ConnectionRow> {
    const existingConnections =
      await this.repository.list(transaction);
    const label = chooseFreeLabel(
      connection.label,
      existingConnections.map((row) => row.label),
    );
    return insertWithNewIdentifier("connection", (id) =>
      this.repository.insert(transaction, {
        ...connection,
        id,
        label,
      }),
    );
  }

  private async setSpaces(
    transaction: DatabaseTransaction,
    connection: Pick<ConnectionRow, "id" | "kind">,
    spaces: SpaceAccess[],
  ): Promise<void> {
    const ownSpaceIds =
      await this.repository.listOwnSpaceIds(transaction);
    if (
      spaces.some(
        (space) => !ownSpaceIds.includes(space.spaceId),
      )
    ) {
      throw new ApplicationError(
        "not_found",
        "One of these spaces isn't there any more.",
      );
    }
    const levels = new Map(
      spaces.map(({ spaceId, level }) => [spaceId, level]),
    );
    await this.repository.replaceSpaces(
      transaction,
      connection.id,
      [...levels].map(([spaceId, level]) => ({
        spaceId,
        // The add-on's key can never save.
        canSave:
          level === "read_and_save" &&
          connection.kind === "assistant",
      })),
    );
  }

  private async requireConnection(
    transaction: DatabaseTransaction,
    connectionId: string,
  ): Promise<Connection> {
    const rows = await this.repository.list(transaction);
    const row = rows.find(({ id }) => id === connectionId);
    if (!row) throw createConnectionNotFoundError();
    return toConnection(
      row,
      await this.repository.listSpaces(transaction),
    );
  }

  private async readLabel(label: string): Promise<string> {
    return readCheckedText(label, this.secretDetection, {
      subject: "The name of a connection",
      maximumCharacters: limits.connectionLabelCharacters,
    });
  }
}

function hashKey(key: string): Buffer {
  return createHash("sha256").update(key).digest();
}

function toConnection(
  row: ConnectionRow,
  spaces: ConnectionSpaceRow[],
): Connection {
  return {
    id: row.id,
    kind: row.kind,
    label: row.label,
    clientId: row.clientId,
    createdAt: row.createdAt.toISOString(),
    lastUsedAt: row.lastUsedAt?.toISOString() ?? null,
    spaces: spaces
      .filter((space) => space.connectionId === row.id)
      .map(({ spaceId, canSave }) => ({
        spaceId,
        level: canSave ? "read_and_save" : "read",
      })),
  };
}

function createConnectionNotFoundError(): ApplicationError {
  return new ApplicationError(
    "not_found",
    "This connection isn't there any more.",
  );
}
