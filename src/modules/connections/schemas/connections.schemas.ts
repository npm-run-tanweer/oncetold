import { z } from "zod";

import { limits } from "@/configuration/limits";

export const spaceAccessListSchema = z
  .array(
    z.object({
      spaceId: z.string(),
      level: z.enum(["read", "read_and_save"]),
    }),
  )
  .min(1, "Pick at least one space.")
  .max(limits.spacesPerPerson);

export const connectionAccessSchema = z.object({
  spaces: spaceAccessListSchema,
});

export const connectionLabelSchema = z.object({
  label: z.string(),
});

export const newSessionKeySchema = z.object({
  label: z.string(),
  spaceIds: z
    .array(z.string())
    .min(1, "Pick at least one space.")
    .max(limits.spacesPerPerson),
});
