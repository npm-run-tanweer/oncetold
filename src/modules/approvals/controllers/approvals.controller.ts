import {
  type PersonContext,
  readPersonId,
} from "@/server/http/application-context";
import { readBody } from "@/server/http/read-request";

import {
  approvalRequestSchema,
  approvalSchema,
} from "../schemas/approvals.schemas";
import type { ApprovalsService } from "../services/approvals.service";

export class ApprovalsController {
  constructor(
    private readonly approvalsService: ApprovalsService,
  ) {}

  readonly describe = async (context: PersonContext) => {
    const { signedRequest } = await readBody(
      context,
      approvalRequestSchema,
    );
    return context.json(
      await this.approvalsService.describeRequest(
        readPersonId(context),
        signedRequest,
      ),
    );
  };

  readonly approve = async (context: PersonContext) => {
    const approval = await readBody(
      context,
      approvalSchema,
    );
    return context.json({
      returnAddress: await this.approvalsService.approve(
        readPersonId(context),
        context.req.raw.headers,
        approval,
      ),
    });
  };

  readonly decline = async (context: PersonContext) => {
    const { signedRequest } = await readBody(
      context,
      approvalRequestSchema,
    );
    return context.json({
      returnAddress: await this.approvalsService.decline(
        context.req.raw.headers,
        signedRequest,
      ),
    });
  };
}
