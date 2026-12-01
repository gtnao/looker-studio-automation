import { z } from "zod";
import { comparisonDateRangeSchema } from "../date-range";
import { componentBaseSchema } from "./base";
import {
  decimalPrecisions,
  missingDataDisplays,
  scorecardFontSizes,
} from "./choices";
import { chartFamilies } from "./kind";
import { choice, options } from "./options";
import {
  backgroundSchema,
  chartHeaderSchema,
  colorSchema,
  titleSchema,
} from "./style";

export type Gauge = z.infer<typeof gaugeSchema>;

export type GaugeOptions = Pick<Gauge, "setup" | "style">;

const setupSchema = options({
  optionalMetrics: z.boolean(),
  showTarget: z.boolean(),
  target: z.number(),
});

const styleSchema = options({
  title: titleSchema,
  compactNumbers: z.boolean(),
  decimalPrecision: z.enum(decimalPrecisions),
  barColor: colorSchema,
  rangeColor: colorSchema,
  axis: options({
    show: z.boolean(),
    min: z.number(),
    max: z.number(),
  }),
  missingData: z.enum(missingDataDisplays),
  labels: options({
    fontColor: colorSchema,
    fontSize: z.union([z.literal("auto"), choice(scorecardFontSizes)]),
    showMetricName: z.boolean(),
    showMetricValue: z.boolean(),
  }),
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const gaugeSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.gauge),
  dataSource: z.string().min(1),
  metric: z.string().min(1),
  // The metrics a viewer may swap in. They take effect once
  // setup.optionalMetrics is on.
  optionalMetrics: z.array(z.string().min(1)).min(1).optional(),
  dateRangeDimension: z.string().min(1).optional(),
  // Where each range of the gauge's scale ends, the lowest first.
  comparisonDateRange: comparisonDateRangeSchema.optional(),
  ranges: z.array(z.number()).optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
