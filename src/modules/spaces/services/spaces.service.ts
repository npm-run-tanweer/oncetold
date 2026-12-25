import { ApplicationError } from "@/common/application-error";
import { readCheckedText } from "@/common/checked-text";
import { insertWithNewIdentifier } from "@/common/identifiers";
import { isRepeatedValueError } from "@/database/database-errors";
import type {
  DatabaseGateway,
  DatabaseTransaction,
} from "@/database/database-gateway";
import { limits } from "@/configuration/limits";
import { product } from "@/configuration/product";
import type { SecretDetectionService } from "@/modules/secrets/services/secret-detection.service";

import {
  chooseSpace,
  type SpaceChoiceResult,
  WHERE_TO_CHANGE_ACCESS,
} from "../domain/space-choice";
import type {
  SpacesRepository,
  SpaceWithCountsRow,
} from "../repository/spaces.repository";
import type {
  OpenSpace,
  Space,
} from "../types/spaces.types";

export class SpacesService {
  constructor(
    private readonly gateway: DatabaseGateway,
    private readonly repository: SpacesRepository,
    private readonly secretDetection: SecretDetectionService,
  ) {}

  async listSpaces(personId: string): Promise<Space[]> {
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const rows =
          await this.repository.listWithCounts(transaction);
        return rows.map((row) => toSpace(row));
      },
    );
  }

  async createSpace(
    personId: string,
    requestedName: string,
  ): Promise<Space> {
    const name = await this.readName(requestedName);
    return this.refuseTakenName(name, () =>
      this.gateway.runAs(
        { kind: "person", personId },
        async (transaction) => {
          // Two tabs can't get past the limit together.
          await this.repository.lock(transaction, [
            personId,
          ]);
          const spaces =
            await this.repository.listOpen(transaction);
          if (spaces.length >= limits.spacesPerPerson) {
            throw new ApplicationError(
              "conflict",
              `You can have up to ${limits.spacesPerPerson} spaces.`,
            );
          }
          const row = await insertWithNewIdentifier(
            "space",
            (id) =>
              this.repository.insert(transaction, {
                id,
                ownerId: personId,
                name,
              }),
          );
          return toSpace({
            ...row,
            projectCount: 0,
            currentFactCount: 0,
          });
        },
      ),
    );
  }

  /** A new account starts with one space. */
  async createFirstSpace(personId: string): Promise<void> {
    await this.createSpace(
      personId,
      product.firstSpaceName,
    );
  }

  async renameSpace(
    personId: string,
    spaceId: string,
    requestedName: string,
  ): Promise<void> {
    const name = await this.readName(requestedName);
    await this.refuseTakenName(name, () =>
      this.gateway.runAs(
        { kind: "person", personId },
        async (transaction) => {
          const row = await this.repository.rename(
            transaction,
            spaceId,
            name,
          );
          if (!row) throw createSpaceNotFoundError();
        },
      ),
    );
  }

  async deleteSpace(
    personId: string,
    spaceId: string,
  ): Promise<void> {
    await this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        await this.repository.lock(transaction, [spaceId]);
        const deletedCount = await this.repository.remove(
          transaction,
          spaceId,
        );
        if (deletedCount === 0) {
          throw createSpaceNotFoundError();
        }
      },
    );
  }

  async listOpenSpaces(
    transaction: DatabaseTransaction,
  ): Promise<OpenSpace[]> {
    return this.repository.listOpen(transaction);
  }

  /** Finds the space a request means, or asks. */
  async resolveSpace(
    transaction: DatabaseTransaction,
    options: {
      space?: string | undefined;
      purpose: "read" | "save";
    },
  ): Promise<SpaceChoiceResult> {
    return chooseSpace({
      ...options,
      openSpaces:
        await this.repository.listOpen(transaction),
    });
  }

  /** Says so when no open space takes anything new. */
  async describeReadOnlyAccess(
    transaction: DatabaseTransaction,
  ): Promise<string | null> {
    const openSpaces =
      await this.repository.listOpen(transaction);
    const isReadOnly =
      openSpaces.length > 0 &&
      openSpaces.every((space) => !space.isOpenForSaving);
    return isReadOnly
      ? `This assistant may only read. ${WHERE_TO_CHANGE_ACCESS}`
      : null;
  }

  /** Says why saving isn't allowed, or returns null. */
  async describeSavingRefusal(
    transaction: DatabaseTransaction,
    spaceId: string,
  ): Promise<string | null> {
    const space = await this.requireSpace(
      transaction,
      spaceId,
    );
    return space.isOpenForSaving
      ? null
      : `This assistant may only read the space "${space.name}". ${WHERE_TO_CHANGE_ACCESS}`;
  }

  async requireSpace(
    transaction: DatabaseTransaction,
    spaceId: string,
  ): Promise<OpenSpace> {
    const openSpaces =
      await this.repository.listOpen(transaction);
    const space = openSpaces.find(
      ({ id }) => id === spaceId,
    );
    if (!space) throw createSpaceNotFoundError();
    return space;
  }

  async lockSpaces(
    transaction: DatabaseTransaction,
    spaceIds: string[],
  ): Promise<void> {
    await this.repository.lock(transaction, spaceIds);
  }

  private async readName(name: string): Promise<string> {
    return readCheckedText(name, this.secretDetection, {
      subject: "The name of a space",
      maximumCharacters: limits.spaceNameCharacters,
    });
  }

  private async refuseTakenName<Result>(
    name: string,
    work: () => Promise<Result>,
  ): Promise<Result> {
    try {
      return await work();
    } catch (error) {
      if (isRepeatedValueError(error)) {
        throw new ApplicationError(
          "conflict",
          `You already have a space called “${name}”.`,
        );
      }
      throw error;
    }
  }
}

function toSpace(row: SpaceWithCountsRow): Space {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.createdAt.toISOString(),
    projectCount: row.projectCount,
    currentFactCount: row.currentFactCount,
  };
}

function createSpaceNotFoundError(): ApplicationError {
  return new ApplicationError(
    "not_found",
    "This space isn't there any more.",
  );
}
