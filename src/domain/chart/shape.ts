import { z } from "zod";
import { componentBaseSchema } from "./base";
import { chartFamilies } from "./kind";
import { backgroundSchema } from "./style";

export type ShapeOptions = Pick<z.infer<typeof shapeSchema>, "style">;

// A shape drawn on the page: a panel behind a group of charts, a divider.
export const shapeSchema = componentBaseSchema
  .pick({ id: true, rect: true, reportLevel: true })
  .extend({
    type: z.enum(chartFamilies.shape),
    style: backgroundSchema.omit({ borderRadius: true }).optional(),
  });
