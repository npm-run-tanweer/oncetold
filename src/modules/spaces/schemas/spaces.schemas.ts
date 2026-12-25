import { z } from "zod";

export const spaceNameSchema = z.object({
  name: z.string(),
});
