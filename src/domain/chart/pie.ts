import { z } from "zod";
import { componentBaseSchema } from "./base";
import { legendSchema } from "./cartesian";
import {
  barColorings,
  fontSizes,
  rowEnds,
  seriesCounts,
  sliceLabels,
  textContrasts,
} from "./choices";
import { chartFamilies } from "./kind";
import { choice, options } from "./options";
import { sortSchema } from "./sort";
import {
  backgroundSchema,
  chartHeaderSchema,
  colorSchema,
  fontFamilySchema,
  titleSchema,
} from "./style";

export type Pie = z.infer<typeof pieSchema>;

export type PieOptions = Pick<Pie, "setup" | "style">;

const setupSchema = options({
  drillDown: z.boolean(),
  defaultDrillDownLevel: z.string().min(1),
  optionalMetrics: z.boolean(),
  metricSliders: z.boolean(),
  // Which slices are drawn, of those the dimension has.
  slices: options({
    from: z.enum(rowEnds),
    showAll: z.boolean(),
    count: choice(seriesCounts),
    groupOthers: z.boolean(),
  }),
  interactions: options({
    crossFilter: z.boolean(),
    changeSorting: z.boolean(),
  }),
});

const styleSchema = options({
  title: titleSchema,
  // The gap between slices, as a share of the pie: 0 to 0.1.
  slicePadding: z.number().min(0).max(0.1),
  sliceCornerRadius: z.int().min(0),
  // The hole in the middle, as a share of the pie: 0 to 0.95.
  hole: z.number().min(0).max(0.95),
  coloring: options({
    by: z.enum(barColorings),
    color: colorSchema,
    othersColor: colorSchema,
  }),
  labels: options({
    text: z.enum(sliceLabels),
    fontFamily: fontFamilySchema,
    fontSize: z.union([z.literal("auto"), choice(fontSizes)]),
    fontColor: colorSchema,
    contrast: z.enum(textContrasts),
  }),
  legend: legendSchema,
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const pieSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.pie),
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
