import {
  type PersonContext,
  readParameter,
  readPersonId,
} from "@/server/http/application-context";
import { readBody } from "@/server/http/read-request";

import { spaceNameSchema } from "../schemas/spaces.schemas";
import type { SpacesService } from "../services/spaces.service";

export class SpacesController {
  constructor(
    private readonly spacesService: SpacesService,
  ) {}

  readonly list = async (context: PersonContext) =>
    context.json(
      await this.spacesService.listSpaces(
        readPersonId(context),
      ),
    );

  readonly create = async (context: PersonContext) => {
    const { name } = await readBody(
      context,
      spaceNameSchema,
    );
    return context.json(
      await this.spacesService.createSpace(
        readPersonId(context),
        name,
      ),
      201,
    );
  };

  readonly rename = async (context: PersonContext) => {
    const { name } = await readBody(
      context,
      spaceNameSchema,
    );
    await this.spacesService.renameSpace(
      readPersonId(context),
      readParameter(context, "spaceId"),
      name,
    );
    return context.body(null, 204);
  };

  readonly remove = async (context: PersonContext) => {
    await this.spacesService.deleteSpace(
      readPersonId(context),
      readParameter(context, "spaceId"),
    );
    return context.body(null, 204);
  };
}
