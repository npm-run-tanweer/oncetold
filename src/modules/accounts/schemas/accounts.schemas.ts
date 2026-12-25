import { z } from "zod";

export const accountChangesSchema = z.object({
  timeZone: z.string().max(80),
});

export const accountExportSchema = z.object({
  format: z.enum(["json", "markdown"]).default("json"),
});
