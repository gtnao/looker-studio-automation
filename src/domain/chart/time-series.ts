import { z } from "zod";
import { comparisonDateRangeSchema } from "../date-range";
import { componentBaseSchema } from "./base";
import {
  axesSchema,
  gridSchema,
  legendSchema,
  referenceBandsSchema,
  referenceLinesSchema,
  seriesSchema,
  xAxisSchema,
  yAxisSchema,
} from "./cartesian";
import { missingDataLines, xAxisRanges, zoomActions } from "./choices";
import { chartFamilies } from "./kind";
import { options } from "./options";
import { backgroundSchema, chartHeaderSchema, titleSchema } from "./style";

export type TimeSeries = z.infer<typeof timeSeriesSchema>;

export type TimeSeriesOptions = Pick<TimeSeries, "setup" | "style">;

const setupSchema = options({
  drillDown: z.boolean(),
  defaultDrillDownLevel: z.string().min(1),
  optionalMetrics: z.boolean(),
  metricSliders: z.boolean(),
  interactions: options({
    crossFilter: z.boolean(),
    zoom: z.boolean(),
  }),
});

const styleSchema = options({
  title: titleSchema,
  // One group for each metric, in the metrics' order.
  series: z.array(seriesSchema),
  missingData: z.enum(missingDataLines),
  smooth: z.boolean(),
  axes: axesSchema.extend({
    xRange: z.enum(xAxisRanges).optional(),
  }),
  yAxis: yAxisSchema,
  xAxis: xAxisSchema.extend({
    tickInterval: z.number().positive().optional(),
  }),
  grid: gridSchema,
  legend: legendSchema,
  referenceLines: referenceLinesSchema,
  referenceBands: referenceBandsSchema,
  zoomBy: z.enum(zoomActions),
  zoomXAxisOnly: z.boolean(),
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const timeSeriesSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.time_series),
  dataSource: z.string().min(1),
  dimension: z.string().min(1),
  // The levels a viewer drills through, the dimension first. They take effect
  // once setup.drillDown is on.
  drillDownDimensions: z.array(z.string().min(1)).min(2).optional(),
  breakdownDimension: z.string().min(1).optional(),
  metrics: z.array(z.string().min(1)).min(1),
  // The metrics a viewer may swap in. They take effect once
  // setup.optionalMetrics is on.
  optionalMetrics: z.array(z.string().min(1)).min(1).optional(),
  dateRangeDimension: z.string().min(1).optional(),
  comparisonDateRange: comparisonDateRangeSchema.optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
