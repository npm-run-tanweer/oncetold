import {
  type PersonContext,
  readParameter,
  readPersonId,
} from "@/server/http/application-context";
import { readBody } from "@/server/http/read-request";

import {
  connectionAccessSchema,
  connectionLabelSchema,
  newSessionKeySchema,
} from "../schemas/connections.schemas";
import type { ConnectionsService } from "../services/connections.service";

export class ConnectionsController {
  constructor(
    private readonly connectionsService: ConnectionsService,
  ) {}

  readonly list = async (context: PersonContext) =>
    context.json(
      await this.connectionsService.listConnections(
        readPersonId(context),
      ),
    );

  readonly changeAccess = async (
    context: PersonContext,
  ) => {
    const { spaces } = await readBody(
      context,
      connectionAccessSchema,
    );
    await this.connectionsService.changeAccess(
      readPersonId(context),
      readParameter(context, "connectionId"),
      spaces,
    );
    return context.body(null, 204);
  };

  readonly rename = async (context: PersonContext) => {
    const { label } = await readBody(
      context,
      connectionLabelSchema,
    );
    await this.connectionsService.renameConnection(
      readPersonId(context),
      readParameter(context, "connectionId"),
      label,
    );
    return context.body(null, 204);
  };

  readonly disconnect = async (context: PersonContext) => {
    await this.connectionsService.disconnect(
      readPersonId(context),
      readParameter(context, "connectionId"),
    );
    return context.body(null, 204);
  };

  readonly createSessionKey = async (
    context: PersonContext,
  ) => {
    const { label, spaceIds } = await readBody(
      context,
      newSessionKeySchema,
    );
    return context.json(
      await this.connectionsService.createSessionKey(
        readPersonId(context),
        label,
        spaceIds,
      ),
      201,
    );
  };
}
