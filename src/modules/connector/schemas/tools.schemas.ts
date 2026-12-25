import { z } from "zod";

import { limits } from "@/configuration/limits";
import {
  FACT_KINDS,
  FINISH_REASONS,
} from "@/modules/facts/types/facts.types";

const projectSchema = z
  .string()
  .describe(
    "The project's name, nickname or id, for example p_8k2m7qda.",
  );

const spaceSchema = z
  .string()
  .describe(
    "The space's name or id. Only needed when several spaces are open.",
  );

const factSchema = z.object({
  text: z
    .string()
    .describe(
      `One statement of up to ${limits.factCharacters} characters that makes sense on its own.`,
    ),
  kind: z
    .enum(FACT_KINDS)
    .describe(
      "background: what the project is, who is involved, useful details. status: where things stand now. decision: something settled, with the reason. open_item: something still to do or decide. preference: how the person likes things done.",
    ),
  about_person: z
    .boolean()
    .optional()
    .describe(
      "True for a fact about the person and not the project. Its kind has to be background or preference.",
    ),
  replaces: z
    .array(z.string())
    .max(limits.replacedFactsPerFact)
    .optional()
    .describe(
      "Ids of saved facts that this one takes the place of.",
    ),
});

const factsSchema = z.array(factSchema);

export const getContextSchema = z.object({
  project: projectSchema.optional(),
  space: spaceSchema.optional(),
});

export const searchFactsSchema = z.object({
  queries: z
    .array(z.string().max(limits.searchWordingCharacters))
    .max(limits.searchWordings)
    .optional()
    .describe(
      "Different wordings of what to look for. Leave it out to read every current fact.",
    ),
  project: projectSchema.optional(),
  space: spaceSchema.optional(),
  include_past: z
    .boolean()
    .optional()
    .describe(
      "True to include facts that were replaced or finished.",
    ),
  cursor: z
    .string()
    .optional()
    .describe(
      "Where to go on, from the last line of an earlier answer.",
    ),
});

export const saveFactsSchema = z.object({
  project: projectSchema.optional(),
  space: spaceSchema.optional(),
  facts: factsSchema.min(1).max(limits.factsPerSave),
});

export const closeFactsSchema = z.object({
  facts: z
    .array(z.string())
    .min(1)
    .max(limits.factsPerFinish)
    .describe("Ids of saved facts, all in one space."),
  reason: z
    .enum(FINISH_REASONS)
    .describe(
      "done: it was finished. not_true: it no longer holds.",
    ),
});

export const createProjectSchema = z.object({
  name: z
    .string()
    .describe("A short name for the project."),
  description: z
    .string()
    .describe("One line that says what the project is."),
  nicknames: z
    .array(z.string())
    .max(limits.nicknamesPerProject)
    .optional()
    .describe("Other names the person uses for it."),
  space: spaceSchema.optional(),
  facts: factsSchema.max(limits.factsPerSave).optional(),
  even_if_similar: z
    .boolean()
    .optional()
    .describe(
      "True after the person has said that it is a different project from the similar one.",
    ),
});

export type GetContextInput = z.output<
  typeof getContextSchema
>;
export type SearchFactsInput = z.output<
  typeof searchFactsSchema
>;
export type SaveFactsInput = z.output<
  typeof saveFactsSchema
>;
export type CloseFactsInput = z.output<
  typeof closeFactsSchema
>;
export type CreateProjectInput = z.output<
  typeof createProjectSchema
>;
