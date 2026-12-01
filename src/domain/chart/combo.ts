import { z } from "zod";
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
import {
  axisSides,
  dataLabelPositions,
  dataLabelTypes,
  gridLineStyles,
  rowEnds,
  zoomActions,
} from "./choices";
import { chartFamilies } from "./kind";
import { options } from "./options";
import { sortSchema } from "./sort";
import {
  backgroundSchema,
  chartHeaderSchema,
  colorSchema,
  titleSchema,
} from "./style";

export type Combo = z.infer<typeof comboSchema>;

export type ComboOptions = Pick<Combo, "setup" | "style">;

const setupSchema = options({
  drillDown: z.boolean(),
  defaultDrillDownLevel: z.string().min(1),
  optionalMetrics: z.boolean(),
  metricSliders: z.boolean(),
  // Which points are drawn, of those the dimension has.
  points: options({
    from: z.enum(rowEnds),
    showAll: z.boolean(),
    count: z.int().min(1),
    groupOthers: z.boolean(),
  }),
  interactions: options({
    crossFilter: z.boolean(),
    changeSorting: z.boolean(),
    zoom: z.boolean(),
  }),
});

const styleSchema = options({
  title: titleSchema,
  // One group for each metric, in the metrics' order.
  series: z.array(
    seriesSchema.extend({
      axis: z.enum(axisSides).optional(),
      // The inside of a box plot's boxes.
      fillColor: colorSchema.optional(),
    }),
  ),
  smooth: z.boolean(),
  stacked: z.boolean(),
  stackAxis: z.enum(axisSides),
  barWidth: z.int().min(0).max(100),
  barBorderColor: colorSchema,
  othersColor: colorSchema,
  dataLabelType: z.enum(dataLabelTypes),
  dataLabelPosition: z.enum(dataLabelPositions),
  axes: axesSchema,
  yAxis: yAxisSchema,
  rightYAxis: yAxisSchema,
  xAxis: xAxisSchema,
  grid: gridSchema.extend({
    showRightYLines: z.boolean().optional(),
    rightYLineStyle: z.enum(gridLineStyles).optional(),
    rightYLineColor: colorSchema.optional(),
  }),
  legend: legendSchema,
  referenceLines: referenceLinesSchema,
  referenceBands: referenceBandsSchema,
  zoomBy: z.enum(zoomActions),
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const comboSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.combo),
  dataSource: z.string().min(1),
  dimension: z.string().min(1),
  // The levels a viewer drills through, the dimension first. They take effect
  // once setup.drillDown is on.
  drillDownDimensions: z.array(z.string().min(1)).min(2).optional(),
  // Only a line chart breaks its lines down by a second dimension.
  breakdownDimension: z.string().min(1).optional(),
  metrics: z.array(z.string().min(1)).min(1),
  // The metrics a viewer may swap in. They take effect once
  // setup.optionalMetrics is on.
  optionalMetrics: z.array(z.string().min(1)).min(1).optional(),
  dateRangeDimension: z.string().min(1).optional(),
  sort: sortSchema.optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
