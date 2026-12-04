import { z } from "zod";
import { conditionalFormatSchema } from "../conditional-format";
import { comparisonDateRangeSchema } from "../date-range";
import { componentBaseSchema } from "./base";
import {
  comparisonTypes,
  decimalPrecisions,
  missingDataDisplays,
  missingDataLines,
  progressVisuals,
  scorecardFontSizes,
  scorecardLineHeights,
  scorecardPaddings,
  textAlignments,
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

export type MetricScorecard = z.infer<typeof metricScorecardSchema>;

export type ScorecardOptions = Pick<MetricScorecard, "setup" | "style">;

const [scorecard, compactScorecard, scorecardWithDimension] =
  chartFamilies.scorecard;

const setupSchema = options({
  optionalMetrics: z.boolean(),
  comparison: options({
    type: z.enum(comparisonTypes),
    value: z.number(),
    showProgress: z.boolean(),
    progressStart: z.number(),
  }),
});

const styleSchema = options({
  title: titleSchema,
  compactNumbers: z.boolean(),
  decimalPrecision: z.enum(decimalPrecisions),
  missingData: z.enum(missingDataDisplays),
  labels: options({
    fontSize: z.union([z.literal("auto"), choice(scorecardFontSizes)]),
    fontColor: colorSchema,
    secondaryFontColor: colorSchema,
    hideFieldName: z.boolean(),
    metricAlignment: z.enum(textAlignments),
    textAlignment: z.enum(textAlignments),
    comparisonAlignment: z.enum(textAlignments),
  }),
  padding: options({
    lineHeight: z.union([z.literal("auto"), choice(scorecardLineHeights)]),
    left: choice(scorecardPaddings),
    right: choice(scorecardPaddings),
    top: choice(scorecardPaddings),
  }),
  progressVisual: z.enum(progressVisuals),
  // How the change from the comparison is shown. The editor has these once
  // the scorecard compares against something.
  comparison: options({
    positiveColor: colorSchema,
    negativeColor: colorSchema,
    compactNumbers: z.boolean(),
    decimalPrecision: z.enum(decimalPrecisions),
    absoluteChange: z.boolean(),
    hideLabel: z.boolean(),
    // What follows the change in place of the period's name.
    label: z.string(),
  }).transform(({ label, ...rest }) =>
    // Against a metric the editor hides the label, and with it the field
    // the label is written in: a label that is given is one to show, and
    // the switch is set before the label is written.
    label == null
      ? rest
      : { ...rest, hideLabel: rest.hideLabel ?? false, label },
  ),
  // The editor has these once the scorecard has a sparkline dimension.
  sparkline: options({
    color: colorSchema,
    fill: z.boolean(),
    smooth: z.boolean(),
    missingData: z.enum(missingDataLines),
  }),
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const metricScorecardSchema = componentBaseSchema.extend({
  type: z.enum([scorecard, compactScorecard]),
  dataSource: z.string().min(1),
  metric: z.string().min(1),
  // The metrics a viewer may swap in. They take effect once
  // setup.optionalMetrics is on.
  optionalMetrics: z.array(z.string().min(1)).min(1).optional(),
  sparklineDimension: z.string().min(1).optional(),
  // The metric compared against. It takes effect once setup.comparison.type
  // is metric.
  comparisonMetric: z.string().min(1).optional(),
  dateRangeDimension: z.string().min(1).optional(),
  comparisonDateRange: comparisonDateRangeSchema.optional(),
  conditionalFormats: z.array(conditionalFormatSchema).min(1).optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});

// A scorecard that shows a dimension's first value has no number to format,
// compare or show progress of.
export const dimensionScorecardSchema = componentBaseSchema.extend({
  type: z.enum([scorecardWithDimension]),
  dataSource: z.string().min(1),
  dimension: z.string().min(1),
  dateRangeDimension: z.string().min(1).optional(),
  comparisonDateRange: comparisonDateRangeSchema.optional(),
  sort: sortSchema.optional(),
  conditionalFormats: z.array(conditionalFormatSchema).min(1).optional(),
  style: styleSchema
    .omit({
      compactNumbers: true,
      progressVisual: true,
      comparison: true,
      sparkline: true,
    })
    .optional(),
});
