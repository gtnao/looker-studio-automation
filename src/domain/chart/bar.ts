import { z } from "zod";
import { conditionalFormatSchema } from "../conditional-format";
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
  barColorings,
  barLabelPositions,
  orientations,
  rowEnds,
  seriesCounts,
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

export type Bar = z.infer<typeof barSchema>;

export type BarOptions = Pick<Bar, "setup" | "style">;

const setupSchema = options({
  drillDown: z.boolean(),
  defaultDrillDownLevel: z.string().min(1),
  optionalMetrics: z.boolean(),
  metricSliders: z.boolean(),
  // Which bars are drawn, of those the dimension has.
  bars: options({
    from: z.enum(rowEnds),
    showAll: z.boolean(),
    count: z.int().min(1),
    groupOthers: z.boolean(),
  }),
  // Which series are drawn, of those the breakdown dimension has.
  series: options({
    from: z.enum(rowEnds),
    showAll: z.boolean(),
    count: choice(seriesCounts),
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
  orientation: z.enum(orientations),
  barWidth: z.int().min(0).max(100),
  stacked: z.boolean(),
  percentStacked: z.boolean(),
  showTotal: z.boolean(),
  dataLabels: dataLabelsSchema.extend({
    position: z.enum(barLabelPositions).optional(),
  }),
  coloring: options({
    by: z.enum(barColorings),
    color: colorSchema,
    barBorderColor: colorSchema,
    othersColor: colorSchema,
  }),
  // The color of each series, in the order the chart draws them: its
  // metrics, or the values of its breakdown dimension while the chart colors
  // them by their order.
  series: z.array(options({ color: colorSchema })),
  axes: axesSchema,
  yAxis: yAxisSchema,
  xAxis: xAxisSchema,
  grid: gridSchema,
  legend: legendSchema,
  referenceLines: referenceLinesSchema,
  referenceBands: referenceBandsSchema,
  zoomBy: z.enum(zoomActions),
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const barSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.bar),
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
  sort: sortSchema.optional(),
  // The order of the series. A chart has it once it has a breakdown
  // dimension.
  secondarySort: sortSchema.optional(),
  conditionalFormats: z.array(conditionalFormatSchema).min(1).optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
