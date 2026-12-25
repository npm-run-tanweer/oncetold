import {
  type PersonContext,
  readPersonId,
} from "@/server/http/application-context";
import {
  readBody,
  readQuery,
} from "@/server/http/read-request";

import { writeExportAsMarkdown } from "../helpers/write-export-as-markdown";
import {
  accountChangesSchema,
  accountExportSchema,
} from "../schemas/accounts.schemas";
import type { AccountsService } from "../services/accounts.service";

const FILE_NAME = "oncetold-export";

export class AccountsController {
  constructor(
    private readonly accountsService: AccountsService,
  ) {}

  readonly read = (context: PersonContext) =>
    context.json(
      this.accountsService.describeAccount(
        context.get("person"),
      ),
    );

  readonly update = async (context: PersonContext) => {
    const { timeZone } = await readBody(
      context,
      accountChangesSchema,
    );
    await this.accountsService.setTimeZone(
      readPersonId(context),
      timeZone,
    );
    return context.body(null, 204);
  };

  readonly download = async (context: PersonContext) => {
    const { format } = readQuery(
      context,
      accountExportSchema,
    );
    const accountExport =
      await this.accountsService.exportAccount(
        context.get("person"),
      );
    return format === "json"
      ? context.body(
          JSON.stringify(accountExport, null, 2),
          200,
          createFileHeaders("application/json", "json"),
        )
      : context.body(
          writeExportAsMarkdown(accountExport),
          200,
          createFileHeaders("text/markdown", "md"),
        );
  };

  readonly remove = async (context: PersonContext) => {
    await this.accountsService.deleteAccount(
      context.get("person"),
    );
    return context.body(null, 204);
  };
}

function createFileHeaders(
  contentType: string,
  extension: string,
): Record<string, string> {
  return {
    "Content-Type": `${contentType}; charset=utf-8`,
    "Content-Disposition": `attachment; filename="${FILE_NAME}.${extension}"`,
  };
}
