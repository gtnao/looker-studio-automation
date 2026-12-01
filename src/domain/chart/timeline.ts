import { z } from "zod";
import { componentBaseSchema } from "./base";
import { axisTextSchema, gridSchema } from "./cartesian";
import {
  barColorings,
  fontSizes,
  missingDataDisplays,
  rowLimits,
  timelineCornerRadii,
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

export type Timeline = z.infer<typeof timelineSchema>;

export type TimelineOptions = Pick<Timeline, "setup" | "style">;

const automaticFontSize = z.union([z.literal("auto"), choice(fontSizes)]);

const setupSchema = options({
  rowLimit: choice(rowLimits),
  interactions: options({
    crossFilter: z.boolean(),
  }),
});

const styleSchema = options({
  title: titleSchema,
  coloring: options({
    by: z.enum(barColorings),
  }),
  missingData: z.enum(missingDataDisplays),
  bars: options({
    showLabels: z.boolean(),
    labelFontFamily: fontFamilySchema,
    labelFontSize: automaticFontSize,
    cornerRadius: z.union([z.literal("auto"), choice(timelineCornerRadii)]),
  }),
  groupByRowLabel: z.boolean(),
  rowLabels: options({
    fontFamily: fontFamilySchema,
    fontSize: automaticFontSize,
    fontColor: colorSchema,
    bold: z.boolean(),
    italic: z.boolean(),
  }),
  chartBackground: colorSchema,
  alternateRowColors: z.boolean(),
  axes: options({
    show: z.boolean(),
    lineColor: colorSchema,
    showYLine: z.boolean(),
    showXLine: z.boolean(),
  }),
  xAxisLabels: axisTextSchema,
  grid: gridSchema.omit({ background: true, borderColor: true }),
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const timelineSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.timeline),
  dataSource: z.string().min(1),
  rowLabel: z.string().min(1),
  barLabel: z.string().min(1).optional(),
  startTime: z.string().min(1),
  // A bar ends at a time or after a duration.
  endTime: z.string().min(1).optional(),
  duration: z.string().min(1).optional(),
  tooltip: z.string().min(1).optional(),
  dateRangeDimension: z.string().min(1).optional(),
  sort: sortSchema.optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
