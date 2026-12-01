import { z } from "zod";
import { componentBaseSchema } from "./base";
import {
  axesSchema,
  dataLabelsSchema,
  gridSchema,
  xAxisSchema,
  yAxisSchema,
} from "./cartesian";
import {
  borderWeights,
  insideOutside,
  orientations,
  textContrasts,
  waterfallTotals,
} from "./choices";
import { chartFamilies } from "./kind";
import { choice, options } from "./options";
import { sortSchema } from "./sort";
import {
  backgroundSchema,
  chartHeaderSchema,
  colorSchema,
  titleSchema,
} from "./style";

export type Waterfall = z.infer<typeof waterfallSchema>;

export type WaterfallOptions = Pick<Waterfall, "setup" | "style">;

const setupSchema = options({
  drillDown: z.boolean(),
  defaultDrillDownLevel: z.string().min(1),
  optionalMetrics: z.boolean(),
  metricSliders: z.boolean(),
  totals: z.enum(waterfallTotals),
  startingValue: z.number(),
  interactions: options({
    crossFilter: z.boolean(),
  }),
});

const barColorsSchema = options({
  fill: colorSchema,
  stroke: colorSchema,
  strokeWeight: choice(borderWeights),
});

const styleSchema = options({
  title: titleSchema,
  orientation: z.enum(orientations),
  barCount: z.int().min(1),
  dataLabels: dataLabelsSchema.omit({ type: true, format: true }).extend({
    contrast: z.enum(textContrasts).optional(),
    position: z.enum(insideOutside).optional(),
  }),
  // The bars that add to the running total, and those that take from it.
  increase: barColorsSchema,
  decrease: barColorsSchema,
  axes: axesSchema.pick({ show: true, lineColor: true }),
  yAxis: yAxisSchema,
  xAxis: xAxisSchema,
  grid: gridSchema,
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const waterfallSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.waterfall),
  dataSource: z.string().min(1),
  dimension: z.string().min(1),
  // The levels a viewer drills through, the dimension first. They take effect
  // once setup.drillDown is on.
  drillDownDimensions: z.array(z.string().min(1)).min(2).optional(),
  metric: z.string().min(1),
  // The metrics a viewer may swap in. They take effect once
  // setup.optionalMetrics is on.
  optionalMetrics: z.array(z.string().min(1)).min(1).optional(),
  dateRangeDimension: z.string().min(1).optional(),
  sort: sortSchema.optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
