import { z } from "zod";
import { numericTypes } from "./field-edit-choice";

export type CalculatedField = z.infer<typeof calculatedFieldSchema>;

// A field worked out by a formula, which one component alone has.
export const calculatedFieldSchema = z.strictObject({
  name: z.string().min(1),
  formula: z.string().min(1),
  // What the result is, as a field edit's dataType. It is given here: the
  // editor does not keep a type changed after the field is made.
  dataType: z
    .union([z.enum(numericTypes), z.string().regex(/^[A-Z]{3}$/)])
    .optional(),
});

// A calculated field as a step carries it, under its name.
export type Formula = Omit<CalculatedField, "name">;
