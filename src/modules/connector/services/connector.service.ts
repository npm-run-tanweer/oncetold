import {
  type CallToolResult,
  McpServer,
} from "@modelcontextprotocol/server";

import { ApplicationError } from "@/common/application-error";
import { limits } from "@/configuration/limits";
import { product } from "@/configuration/product";
import type { UsageLimitsService } from "@/modules/usage-limits/services/usage-limits.service";
import { writeLog } from "@/server/logging/write-log";

import {
  REFUSAL_STARTS,
  SERVER_INSTRUCTIONS,
  SERVICE_UNAVAILABLE,
  TOOL_TEXTS,
  type ToolName,
} from "../domain/tool-texts";
import {
  closeFactsSchema,
  createProjectSchema,
  getContextSchema,
  saveFactsSchema,
  searchFactsSchema,
} from "../schemas/tools.schemas";
import type {
  ConnectorCaller,
  ToolAnswer,
} from "../types/connector.types";
import type { ToolsService } from "./tools.service";

const READS_ONLY = {
  readOnlyHint: true,
  openWorldHint: false,
};

/** Saving is safe to repeat, and can end older facts. */
const CHANGES_FACTS = {
  readOnlyHint: false,
  destructiveHint: true,
  idempotentHint: true,
  openWorldHint: false,
};

/**
 * Claude Code only lists the names of outside tools, until
 * it looks for one. These have to come to mind unasked.
 */
const ALWAYS_LOADED = { "anthropic/alwaysLoad": true };

/** Offers the tools to one assistant for one request. */
export class ConnectorService {
  constructor(
    private readonly toolsService: ToolsService,
    private readonly usageLimitsService: UsageLimitsService,
    private readonly applicationUrl: string,
  ) {}

  createServer(caller: ConnectorCaller): McpServer {
    const { connectionId } = caller;
    const server = new McpServer(
      {
        name: product.serverName,
        title: product.name,
        version: product.version,
        websiteUrl: this.applicationUrl,
      },
      {
        instructions: SERVER_INSTRUCTIONS,
        capabilities: { tools: { listChanged: false } },
      },
    );

    server.registerTool(
      "get_context",
      {
        ...TOOL_TEXTS.get_context,
        inputSchema: getContextSchema,
        annotations: READS_ONLY,
        _meta: ALWAYS_LOADED,
      },
      (input) =>
        this.runTool("get_context", caller, () =>
          this.toolsService.getContext(connectionId, input),
        ),
    );
    server.registerTool(
      "search_facts",
      {
        ...TOOL_TEXTS.search_facts,
        inputSchema: searchFactsSchema,
        annotations: READS_ONLY,
      },
      (input) =>
        this.runTool("search_facts", caller, () =>
          this.toolsService.searchFacts(
            connectionId,
            input,
          ),
        ),
    );
    server.registerTool(
      "save_facts",
      {
        ...TOOL_TEXTS.save_facts,
        inputSchema: saveFactsSchema,
        annotations: CHANGES_FACTS,
        _meta: ALWAYS_LOADED,
      },
      (input) =>
        this.runTool("save_facts", caller, () =>
          this.toolsService.saveFacts(connectionId, input),
        ),
    );
    server.registerTool(
      "close_facts",
      {
        ...TOOL_TEXTS.close_facts,
        inputSchema: closeFactsSchema,
        annotations: CHANGES_FACTS,
      },
      (input) =>
        this.runTool("close_facts", caller, () =>
          this.toolsService.closeFacts(connectionId, input),
        ),
    );
    server.registerTool(
      "create_project",
      {
        ...TOOL_TEXTS.create_project,
        inputSchema: createProjectSchema,
        annotations: {
          ...CHANGES_FACTS,
          destructiveHint: false,
        },
      },
      (input) =>
        this.runTool("create_project", caller, () =>
          this.toolsService.createProject(
            connectionId,
            input,
          ),
        ),
    );
    return server;
  }

  private async runTool(
    tool: ToolName,
    { connectionId, requestId }: ConnectorCaller,
    work: () => Promise<ToolAnswer>,
  ): Promise<CallToolResult> {
    const startedAt = performance.now();
    const answer = this.usageLimitsService.isWithinLimit(
      "calls",
      connectionId,
    )
      ? await this.answerCall(tool, requestId, work)
      : createTooManyCallsAnswer();
    writeLog("info", "tool_called", {
      requestId,
      tool,
      connectionId,
      outcome: answer.outcome,
      milliseconds: Math.round(
        performance.now() - startedAt,
      ),
    });
    return {
      content: [{ type: "text", text: answer.text }],
      isError: answer.outcome === "error",
    };
  }

  private async answerCall(
    tool: ToolName,
    requestId: string,
    work: () => Promise<ToolAnswer>,
  ): Promise<ToolAnswer> {
    try {
      return await work();
    } catch (error) {
      // The assistant can act on these, so they are
      // answers and not failures.
      if (error instanceof ApplicationError) {
        return {
          outcome: "refused",
          text: `${REFUSAL_STARTS[tool]}${error.message}`,
        };
      }
      // The message could hold a fact, so only the kind of
      // error is written down.
      writeLog("error", "tool_failed", {
        requestId,
        errorName:
          error instanceof Error ? error.name : "unknown",
      });
      return {
        outcome: "error",
        text: SERVICE_UNAVAILABLE,
      };
    }
  }
}

function createTooManyCallsAnswer(): ToolAnswer {
  return {
    outcome: "refused",
    text: `Nothing was read or saved. One assistant can make ${limits.callsPerMinute} calls a minute. Try again in a minute.`,
  };
}
