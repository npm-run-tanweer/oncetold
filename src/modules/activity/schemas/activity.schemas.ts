import { z } from "zod";

const LONGEST_CHART_IN_DAYS = 90;

export const activityListSchema = z.object({
  beforeId: z
    .string()
    .regex(/^\d{1,18}$/)
    .optional(),
  sourceLabel: z.string().optional(),
  show: z.enum(["reads", "changes"]).optional(),
});

export const dailyActivitySchema = z.object({
  days: z.coerce
    .number()
    .int()
    .min(1)
    .max(LONGEST_CHART_IN_DAYS)
    .default(30),
});
