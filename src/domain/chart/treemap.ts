import { z } from "zod";
import { componentBaseSchema } from "./base";
import { legendSchema } from "./cartesian";
import {
  fontSizes,
  rowEnds,
  treemapColorings,
  treemapColorSources,
  treemapLabels,
  treemapLevels,
} from "./choices";
import { chartFamilies } from "./kind";
import { choice, options } from "./options";
import {
  backgroundSchema,
  chartHeaderSchema,
  colorSchema,
  fontFamilySchema,
  titleSchema,
} from "./style";

export type Treemap = z.infer<typeof treemapSchema>;

export type TreemapOptions = Pick<Treemap, "setup" | "style">;

const setupSchema = options({
  drillDown: z.boolean(),
  defaultDrillDownLevel: z.string().min(1),
  levels: choice(treemapLevels),
  optionalMetrics: z.boolean(),
  metricSliders: z.boolean(),
  colorBy: z.enum(treemapColorSources),
  // More than one tone for each value of the color dimension.
  multiTone: z.boolean(),
  // Which rows are drawn, of those the dimensions have.
  rows: options({
    from: z.enum(rowEnds),
    showAll: z.boolean(),
    count: z.int().min(1),
    groupOthers: z.boolean(),
  }),
  interactions: options({
    crossFilter: z.boolean(),
  }),
});

const styleSchema = options({
  title: titleSchema,
  showBranchHeader: z.boolean(),
  branchHeaderColor: colorSchema,
  showScale: z.boolean(),
  cornerRadius: z.int().min(0),
  coloring: options({
    mode: z.enum(treemapColorings),
    color: colorSchema,
    maxColor: colorSchema,
    midColor: colorSchema,
    minColor: colorSchema,
    othersColor: colorSchema,
  }),
  labels: options({
    text: z.enum(treemapLabels),
    fontFamily: fontFamilySchema,
    fontSize: choice(fontSizes),
    fontColor: colorSchema,
  }),
  // A treemap has a legend while it is colored by a dimension.
  legend: legendSchema,
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const treemapSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.treemap),
  dataSource: z.string().min(1),
  // The levels of the tree, the outermost first.
  dimensions: z.array(z.string().min(1)).min(1),
  metric: z.string().min(1),
  // The metric the boxes are colored by, while setup.colorBy is metric.
  colorMetric: z.string().min(1).optional(),
  // The dimension the boxes are colored by, once setup.colorBy is dimension.
  colorDimension: z.string().min(1).optional(),
  secondaryLabelMetric: z.string().min(1).optional(),
  // The metrics a viewer may swap in. They take effect once
  // setup.optionalMetrics is on.
  optionalMetrics: z.array(z.string().min(1)).min(1).optional(),
  dateRangeDimension: z.string().min(1).optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
