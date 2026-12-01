import { z } from "zod";
import { comparisonDateRangeSchema } from "../date-range";
import { componentBaseSchema } from "./base";
import {
  axesSchema,
  gridSchema,
  legendSchema,
  referenceBandsSchema,
  referenceLinesSchema,
  xAxisSchema,
  yAxisSchema,
} from "./cartesian";
import { bubbleOpacities, scatterTrendlineTypes, zoomActions } from "./choices";
import { chartFamilies } from "./kind";
import { choice, options } from "./options";
import { sortSchema } from "./sort";
import {
  backgroundSchema,
  chartHeaderSchema,
  colorSchema,
  titleSchema,
} from "./style";

export type Scatter = z.infer<typeof scatterSchema>;

export type ScatterOptions = Pick<Scatter, "setup" | "style">;

const setupSchema = options({
  drillDown: z.boolean(),
  defaultDrillDownLevel: z.string().min(1),
  metricSliders: z.boolean(),
  // How many bubbles are drawn, of those the dimension has.
  bubbles: options({
    showAll: z.boolean(),
    count: z.int().min(1),
  }),
  interactions: options({
    crossFilter: z.boolean(),
    zoom: z.boolean(),
  }),
});

const styleSchema = options({
  title: titleSchema,
  showDataLabels: z.boolean(),
  maxBubbleSize: z.number().positive(),
  bubbleOpacity: choice(bubbleOpacities),
  // The dimension whose values color the bubbles, or "none" for one color.
  colorBy: z.string().min(1),
  bubbleColor: colorSchema,
  trendline: z.enum(scatterTrendlineTypes),
  axes: axesSchema.omit({ alignBothToZero: true }),
  yAxis: yAxisSchema,
  xAxis: xAxisSchema.extend({
    min: z.number().optional(),
    max: z.number().optional(),
    tickInterval: z.number().positive().optional(),
    logScale: z.boolean().optional(),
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

export const scatterSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.scatter),
  dataSource: z.string().min(1),
  dimension: z.string().min(1),
  // The levels a viewer drills through, the dimension first. They take effect
  // once setup.drillDown is on.
  drillDownDimensions: z.array(z.string().min(1)).min(2).optional(),
  metricX: z.string().min(1),
  metricY: z.string().min(1),
  metricSize: z.string().min(1).optional(),
  dateRangeDimension: z.string().min(1).optional(),
  comparisonDateRange: comparisonDateRangeSchema.optional(),
  sort: sortSchema.optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
