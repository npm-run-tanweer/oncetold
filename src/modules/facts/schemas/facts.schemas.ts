import { z } from "zod";

import { limits } from "@/configuration/limits";

import {
  FACT_KINDS,
  FINISH_REASONS,
} from "../types/facts.types";

/** Longer texts are refused by name, not cut off here. */
const LONGEST_REQUEST_TEXT = limits.factCharacters * 10;

const factIdSchema = z.string().max(40);
const factKindSchema = z.enum(FACT_KINDS);
const textSchema = z.string().max(LONGEST_REQUEST_TEXT);

const newFactSchema = z.object({
  text: textSchema,
  kind: factKindSchema,
  isAboutPerson: z.boolean().optional(),
});

export const newFactsSchema = z.object({
  projectId: z.string().optional(),
  spaceId: z.string().optional(),
  /** The assistant that pasted lines come from. */
  importedFrom: z.string().trim().min(1).max(30).optional(),
  facts: z
    .array(newFactSchema)
    .min(1)
    .max(limits.factsPerSave),
});

export const factListSchema = z.object({
  spaceId: z.string().optional(),
  projectId: z.string().optional(),
  about: z.enum(["person", "projects"]).optional(),
  kind: factKindSchema.optional(),
  sourceLabel: z.string().optional(),
  savedFrom: z.iso
    .datetime()
    .transform((moment) => new Date(moment))
    .optional(),
  savedUntil: z.iso
    .datetime()
    .transform((moment) => new Date(moment))
    .optional(),
  state: z
    .enum(["current", "ended", "all"])
    .default("current"),
  search: z
    .string()
    .max(limits.searchWordingCharacters)
    .optional(),
  offset: z.coerce.number().int().min(0).default(0),
});

export const factChangesSchema = z.object({
  text: textSchema,
  kind: factKindSchema,
});

export const factPinSchema = z.object({
  isPinned: z.boolean(),
});

export const factFinishingSchema = z.object({
  factIds: z
    .array(factIdSchema)
    .min(1)
    .max(limits.factsPerSelection),
  reason: z.enum(FINISH_REASONS),
});

export const factIdsSchema = z.object({
  factIds: z
    .array(factIdSchema)
    .min(1)
    .max(limits.factsPerSelection),
});

export const factProjectSchema = z.object({
  projectId: z.string(),
});

export const projectMergeSchema = z.object({
  projectId: z.string(),
  remainingProjectId: z.string(),
});

export const lookAlikeListSchema = z.object({
  projectId: z.string().optional(),
});

export const lookAlikeSettlementSchema = z.object({
  newerFactId: factIdSchema,
  olderFactId: factIdSchema,
  remainingFactId: factIdSchema.nullable(),
});
