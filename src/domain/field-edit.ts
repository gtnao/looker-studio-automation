import { z } from "zod";
import {
  aggregations,
  comparisonCalculations,
  numberFormats,
  runningCalculations,
} from "./field-edit-choice";

export type FieldEdit = z.infer<typeof fieldEditSchema>;

// A change to a field as this chart uses it. The data source's field stays as
// it is. The name comes last: the other parts of the definition name the
// field as the data source does.
export const fieldEditSchema = z.strictObject({
  // The field, by the name the data source gives it.
  field: z.string().min(1),
  // The rest are for a field used as a metric.
  format: z.enum(numberFormats).optional(),
  aggregation: z.enum(aggregations).optional(),
  comparisonCalculation: z.enum(comparisonCalculations).optional(),
  runningCalculation: z.enum(runningCalculations).optional(),
  // The name the chart shows the field under.
  name: z.string().min(1).optional(),
});
