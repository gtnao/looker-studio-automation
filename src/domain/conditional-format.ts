import { z } from "zod";
import { colorSchema } from "./chart/style";
import {
  formatEmptinessConditions,
  formatValueConditions,
} from "./format-condition";

export type ConditionalFormat = z.infer<typeof conditionalFormatSchema>;

export type FormatExpression = z.infer<typeof expressionSchema>;

// The field is left out for a chart that shows one value (a scorecard): its
// rule is about that value.
const fieldSchema = z.string().min(1).optional();

const expressionSchema = z.discriminatedUnion("condition", [
  z.strictObject({
    field: fieldSchema,
    condition: z.enum(formatValueConditions),
    value: z.union([z.string(), z.number()]),
  }),
  z.strictObject({
    field: fieldSchema,
    condition: z.enum(formatEmptinessConditions),
  }),
]);

// Colors the parts of a chart whose values pass every item of `all`. An item
// is one expression, or `any`: expressions of which one is enough.
export const conditionalFormatSchema = z
  .strictObject({
    all: z
      .array(
        z.union([
          expressionSchema,
          z.strictObject({ any: z.array(expressionSchema).min(1) }),
        ]),
      )
      .min(1),
    // The field whose values are colored. Left out, the editor's own choice
    // stands (in a table, the whole row).
    targetField: z.string().min(1).optional(),
    fontColor: colorSchema.optional(),
    backgroundColor: colorSchema.optional(),
  })
  .refine(
    (format) => format.fontColor != null || format.backgroundColor != null,
    { message: "A conditional format sets a font color or a background color" },
  );

export function formatRows(format: ConditionalFormat): FormatExpression[][] {
  return format.all.map((item) => ("any" in item ? item.any : [item]));
}
