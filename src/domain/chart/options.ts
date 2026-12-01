import { z } from "zod";

// What an option of a chart can be set to.
export type OptionValue = boolean | string | number;

// Where an option sits in a chart's definition: the keys from the chart down
// to it, with a number where it passes through a list.
export type OptionPath = (string | number)[];

// A group of options, each of which may be left out: an option left out keeps
// the value the editor gives a new chart.
export function options<Shape extends z.ZodRawShape>(shape: Shape) {
  return z.strictObject(shape).partial();
}

export function choice<const Values extends readonly [number, ...number[]]>(
  values: Values,
) {
  return z.union(values.map((value) => z.literal(value))) as z.ZodType<
    Values[number]
  >;
}
