import { z } from "zod";
import { comparisonDateRangeSchema } from "../date-range";
import { componentBaseSchema } from "./base";
import { decimalPrecisions } from "./choices";
import { chartFamilies } from "./kind";
import { options } from "./options";
import {
  backgroundSchema,
  chartHeaderSchema,
  colorSchema,
  fontFamilySchema,
  titleSchema,
} from "./style";

export type Bullet = z.infer<typeof bulletSchema>;

export type BulletOptions = Pick<Bullet, "setup" | "style">;

const setupSchema = options({
  optionalMetrics: z.boolean(),
  // Where each of the scale's three ranges ends.
  ranges: options({
    first: z.number(),
    second: z.number(),
    third: z.number(),
  }),
  showTarget: z.boolean(),
  target: z.number(),
});

const styleSchema = options({
  title: titleSchema,
  barColor: colorSchema,
  rangeColor: colorSchema,
  axis: options({
    show: z.boolean(),
    fontColor: colorSchema,
    fontFamily: fontFamilySchema,
    compactNumbers: z.boolean(),
    decimalPrecision: z.enum(decimalPrecisions),
  }),
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const bulletSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.bullet),
  dataSource: z.string().min(1),
  metric: z.string().min(1),
  // The metrics a viewer may swap in. They take effect once
  // setup.optionalMetrics is on.
  optionalMetrics: z.array(z.string().min(1)).min(1).optional(),
  dateRangeDimension: z.string().min(1).optional(),
  comparisonDateRange: comparisonDateRangeSchema.optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
