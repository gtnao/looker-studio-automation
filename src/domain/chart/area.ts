import { z } from "zod";
import { componentBaseSchema } from "./base";
import {
  axesSchema,
  dataLabelsSchema,
  gridSchema,
  legendSchema,
  referenceBandsSchema,
  referenceLinesSchema,
  xAxisSchema,
  yAxisSchema,
} from "./cartesian";
import {
  areaColorings,
  rowEnds,
  seriesCounts,
  xAxisRanges,
  zoomActions,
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

export type Area = z.infer<typeof areaSchema>;

export type AreaOptions = Pick<Area, "setup" | "style">;

const setupSchema = options({
  drillDown: z.boolean(),
  defaultDrillDownLevel: z.string().min(1),
  optionalMetrics: z.boolean(),
  metricSliders: z.boolean(),
  // Which series are drawn, of those the breakdown dimension has.
  series: options({
    from: z.enum(rowEnds),
    showAll: z.boolean(),
    count: choice(seriesCounts),
    groupOthers: z.boolean(),
  }),
  interactions: options({
    crossFilter: z.boolean(),
    zoom: z.boolean(),
  }),
});

const styleSchema = options({
  title: titleSchema,
  cumulative: z.boolean(),
  showPoints: z.boolean(),
  // An area chart labels each point with its value and nothing else.
  dataLabels: dataLabelsSchema.omit({ type: true, format: true }),
  coloring: options({
    by: z.enum(areaColorings),
    othersColor: colorSchema,
  }),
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

export const areaSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.area),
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
  // The order of the series.
  sort: sortSchema.optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
