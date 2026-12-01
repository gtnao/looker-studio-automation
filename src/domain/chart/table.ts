import { z } from "zod";
import { componentBaseSchema } from "./base";

export type Table = z.infer<typeof tableSchema>;

export const tableSchema = componentBaseSchema.extend({
  type: z.literal("table"),
  dataSource: z.string().min(1),
  dimensions: z.array(z.string().min(1)).min(1),
  metrics: z.array(z.string().min(1)).min(1),
});
