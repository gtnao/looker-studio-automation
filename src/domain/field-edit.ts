import { z } from "zod";
import {
  aggregations,
  comparisonCalculations,
  dateTypes,
  numberFormats,
  numericTypes,
  runningCalculations,
} from "./field-edit-choice";

export type FieldEdit = z.infer<typeof fieldEditSchema>;

// A change to a field as this chart uses it. The data source's field stays as
// it is. The name comes last: the other parts of the definition name the
// field as the data source does.
export const fieldEditSchema = z
  .strictObject({
    // The field, by the name the data source gives it.
    field: z.string().min(1),
    // What the field is. A number is a plain number, a percentage, a length
    // of time, or an amount in a currency, named by its three-letter code. A
    // date is the whole date or a part of it: its year and month, say.
    dataType: z
      .union([
        z.enum(numericTypes),
        z.enum(dateTypes),
        z.string().regex(/^[A-Z]{3}$/),
      ])
      .optional(),
    // The rest are for a field used as a metric.
    format: z.enum(numberFormats).optional(),
    // A pattern of the editor's own, in place of a ready-made format:
    // #,##0.0 or 0.0'%' for example.
    customFormat: z.string().min(1).optional(),
    aggregation: z.enum(aggregations).optional(),
    comparisonCalculation: z.enum(comparisonCalculations).optional(),
    runningCalculation: z.enum(runningCalculations).optional(),
    // The name the chart shows the field under.
    name: z.string().min(1).optional(),
  })
  .refine((edit) => edit.format == null || edit.customFormat == null, {
    message: "A field takes a format or a custom format, not both",
  })
  .refine(
    (edit) =>
      edit.format == null ||
      edit.dataType == null ||
      (numericTypes as readonly string[]).includes(edit.dataType) ||
      (dateTypes as readonly string[]).includes(edit.dataType) ||
      currencyFormats.includes(edit.format),
    {
      message:
        "A currency takes the formats default, number_0 and number_2, or a custom format",
    },
  );

// The ready-made formats the editor lists for a currency in the places it
// lists them for a number.
const currencyFormats: readonly string[] = ["default", "number_0", "number_2"];
