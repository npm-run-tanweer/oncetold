import { z } from "zod";

import {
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
  ToolDescription,
  ToolParameter,
} from "../types/tool-description.types";

type ObjectSchema = z.core.JSONSchema.JSONSchema;

const TOOLS: [ToolName, z.ZodType, boolean][] = [
  ["get_context", getContextSchema, true],
  ["search_facts", searchFactsSchema, true],
  ["save_facts", saveFactsSchema, false],
  ["close_facts", closeFactsSchema, false],
  ["create_project", createProjectSchema, false],
];

/**
 * The tools as the reference page shows them. It reads the
 * same schemas that check every call.
 */
export function describeTools(): ToolDescription[] {
  return TOOLS.map(([name, schema, isReadOnly]) => ({
    name,
    title: TOOL_TEXTS[name].title,
    text: TOOL_TEXTS[name].description,
    isReadOnly,
    parameters: describeParameters(z.toJSONSchema(schema)),
  }));
}

function describeParameters({
  properties = {},
  required = [],
}: ObjectSchema): ToolParameter[] {
  return Object.entries(properties).map(
    ([name, property]) => {
      const schema = property as ObjectSchema;
      const items = schema.items as
        ObjectSchema | undefined;
      return {
        name,
        type: describeType(schema),
        isRequired: required.includes(name),
        text: schema.description ?? "",
        ...(items?.properties && {
          parts: describeParameters(items),
        }),
      };
    },
  );
}

function describeType({
  type,
  enum: choices,
  items,
  maxItems,
}: ObjectSchema): string {
  if (choices) return choices.join(", ");
  if (type === "boolean") return "true or false";
  if (type !== "array") return "text";
  const isList = (items as ObjectSchema).properties;
  const entries = isList ? "facts" : "texts";
  return maxItems
    ? `list of up to ${maxItems} ${entries}`
    : `list of ${entries}`;
}
