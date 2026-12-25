import { z } from "zod";

export const projectDetailsSchema = z.object({
  name: z.string(),
  description: z.string().default(""),
  nicknames: z.array(z.string()).default([]),
});

export const newProjectSchema = projectDetailsSchema.extend(
  {
    spaceId: z.string(),
    isSimilarAllowed: z.boolean().default(false),
  },
);

export const projectArchivingSchema = z.object({
  isArchived: z.boolean(),
});

export const projectSpaceSchema = z.object({
  spaceId: z.string(),
});
