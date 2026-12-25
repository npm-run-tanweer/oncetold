import { z } from "zod";

import { spaceAccessListSchema } from "@/modules/connections/schemas/connections.schemas";

const signedRequestSchema = z.string().min(1).max(8000);

export const approvalRequestSchema = z.object({
  signedRequest: signedRequestSchema,
});

export const approvalSchema = z.object({
  signedRequest: signedRequestSchema,
  spaces: spaceAccessListSchema,
  connectionId: z.string().nullable().default(null),
});
