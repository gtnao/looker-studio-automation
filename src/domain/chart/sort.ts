import { z } from "zod";
import { sortDirections } from "./choices";

export type Sort = z.infer<typeof sortSchema>;

// A chart with series sorts its series apart from its bars or points.
export type SortTarget = "primary" | "secondary";

export const sortSchema = z.strictObject({
  field: z.string().min(1),
  direction: z.enum(sortDirections),
});
