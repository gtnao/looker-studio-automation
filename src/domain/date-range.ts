import { z } from "zod";
import { comparisonPresets, dateRangePresets } from "./date-range-preset";

export type DateRange = z.infer<typeof dateRangeSchema>;

export type ComparisonDateRange = z.infer<typeof comparisonDateRangeSchema>;

export type FixedDateRange = z.infer<typeof fixedSchema>;

// A day, written 2024-01-15.
const daySchema = z.iso.date();

const fixedSchema = z
  .strictObject({ from: daySchema, to: daySchema })
  .refine((range) => range.from <= range.to, {
    message: "A range ends on or after the day it starts",
  });

// The dates a chart shows, in place of the ones the report gives it.
export const dateRangeSchema = z.union([
  z.strictObject({
    preset: z.enum(dateRangePresets),
    // For a range of past days: whether it ends today or yesterday.
    includeToday: z.boolean().optional(),
  }),
  fixedSchema,
]);

// The dates a chart compares its own against.
export const comparisonDateRangeSchema = z.union([
  z.strictObject({ preset: z.enum(comparisonPresets) }),
  fixedSchema,
]);
