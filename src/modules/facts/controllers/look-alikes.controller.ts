import {
  type PersonContext,
  readPersonId,
} from "@/server/http/application-context";
import {
  readBody,
  readQuery,
} from "@/server/http/read-request";

import {
  lookAlikeListSchema,
  lookAlikeSettlementSchema,
} from "../schemas/facts.schemas";
import type { LookAlikesService } from "../services/look-alikes.service";

export class LookAlikesController {
  constructor(
    private readonly lookAlikesService: LookAlikesService,
  ) {}

  readonly list = async (context: PersonContext) => {
    const { projectId } = readQuery(
      context,
      lookAlikeListSchema,
    );
    return context.json(
      await this.lookAlikesService.listOpenPairs(
        readPersonId(context),
        projectId,
      ),
    );
  };

  readonly settle = async (context: PersonContext) => {
    await this.lookAlikesService.settlePair(
      readPersonId(context),
      await readBody(context, lookAlikeSettlementSchema),
    );
    return context.body(null, 204);
  };
}
