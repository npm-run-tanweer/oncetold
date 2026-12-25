import { sql } from "kysely";

import type { DatabaseTransaction } from "@/database/database-gateway";
import type { FactRow } from "@/modules/facts/model/facts.model";

type SummaryFactRow = FactRow & { totalCount: number };

export class SummariesRepository {
  /**
   * The current facts of a project and about the person in
   * its space. Of each kind only the first ones, because a
   * summary never shows more.
   */
  async listFactsForSummary(
    transaction: DatabaseTransaction,
    place: {
      spaceId: string;
      projectId: string | null;
      personId: string;
    },
    maximumPerKind: number,
  ): Promise<SummaryFactRow[]> {
    return transaction
      .selectFrom((query) =>
        query
          .selectFrom("facts")
          .where("endedAt", "is", null)
          .where("spaceId", "=", place.spaceId)
          .where((expression) =>
            expression.or([
              expression("projectId", "=", place.projectId),
              expression(
                "aboutPerson",
                "=",
                place.personId,
              ),
            ]),
          )
          .selectAll()
          .select([
            sql<number>`(count(*) over ())::int`.as(
              "totalCount",
            ),
            sql<number>`row_number() over (
              partition by kind, project_id is null
              order by pinned desc, created_at desc, id
            )`.as("position"),
          ])
          .as("ranked"),
      )
      .where((expression) =>
        expression.or([
          expression("position", "<=", maximumPerKind),
          expression("pinned", "=", true),
        ]),
      )
      .selectAll()
      .execute();
  }
}
