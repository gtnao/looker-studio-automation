import { z } from "zod";
import { sortDirections } from "./choices";

export type Sort = z.infer<typeof sortSchema>;

export const sortSchema = z.strictObject({
  field: z.string().min(1),
  direction: z.enum(sortDirections),
});
