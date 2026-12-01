import { z } from "zod";
import { rectSchema } from "../rect";

export const componentBaseSchema = z.strictObject({
  id: z.string().regex(/^[a-z][a-z0-9_]*$/),
  rect: rectSchema,
});
