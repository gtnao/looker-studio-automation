import { z } from "zod";
import { dateRangeSchema } from "../date-range";
import { fieldEditSchema } from "../field-edit";
import { rectSchema } from "../rect";

export const componentBaseSchema = z.strictObject({
  id: z.string().regex(/^[a-z][a-z0-9_]*$/),
  rect: rectSchema,
  // Shows the component on every page of the report, in this place.
  reportLevel: z.boolean().optional(),
  // The names of the report's filters this component's data passes through.
  filters: z.array(z.string().min(1)).min(1).optional(),
  dateRange: dateRangeSchema.optional(),
  fieldEdits: z.array(fieldEditSchema).min(1).optional(),
});
