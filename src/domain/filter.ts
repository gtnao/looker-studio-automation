import { z } from "zod";
import { valueConditions } from "./filter-condition";

export type Filter = z.infer<typeof filterSchema>;

export type FilterExpression = z.infer<typeof expressionSchema>;

// A date is written as the day, 2024-01-15.
const valueSchema = z.union([z.string(), z.number(), z.boolean()]);

const expressionBase = {
  field: z.string().min(1),
  // Keeps the rows the condition does not hold for.
  exclude: z.boolean().optional(),
};

const expressionSchema = z.discriminatedUnion("condition", [
  z.strictObject({
    ...expressionBase,
    condition: z.enum(valueConditions),
    value: valueSchema,
  }),
  z.strictObject({
    ...expressionBase,
    condition: z.literal("in"),
    values: z.array(z.union([z.string(), z.number()])).min(1),
  }),
  z.strictObject({
    ...expressionBase,
    condition: z.literal("between"),
    from: z.union([z.string(), z.number()]),
    to: z.union([z.string(), z.number()]),
  }),
  z.strictObject({
    ...expressionBase,
    condition: z.literal("is_null"),
  }),
]);

// A filter keeps the rows that pass every item of `all`. An item is one
// expression, or `any`: expressions of which one is enough.
export const filterSchema = z.strictObject({
  // The editor knows a filter by its name. A report that already has a
  // filter of this name keeps it as it is, and the chart uses that one.
  name: z.string().min(1),
  all: z
    .array(
      z.union([
        expressionSchema,
        z.strictObject({ any: z.array(expressionSchema).min(1) }),
      ]),
    )
    .min(1),
});

export function filterRows(filter: Filter): FilterExpression[][] {
  return filter.all.map((item) => ("any" in item ? item.any : [item]));
}
