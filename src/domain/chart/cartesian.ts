import { z } from "zod";
import {
  axisSides,
  dataLabelFormats,
  dataLabelTypes,
  decimalPrecisions,
  fontSizes,
  gridLineStyles,
  legendPositions,
  lineWeights,
  opacities,
  referenceLineCalculations,
  referenceLineTypes,
  seriesTypes,
  textAlignments,
  trendlineTypes,
} from "./choices";
import { choice, options } from "./options";
import { colorSchema, fontFamilySchema } from "./style";

// The style blocks of the charts drawn on a pair of axes.

const automaticFontSize = z.union([z.literal("auto"), choice(fontSizes)]);

export const axisTextSchema = options({
  fontFamily: fontFamilySchema,
  fontSize: z.int().min(1),
  fontColor: colorSchema,
  bold: z.boolean(),
  italic: z.boolean(),
});

export const axesSchema = options({
  show: z.boolean(),
  lineColor: colorSchema,
  reverseY: z.boolean(),
  reverseX: z.boolean(),
  alignBothToZero: z.boolean(),
});

export const yAxisSchema = options({
  showTitle: z.boolean(),
  title: axisTextSchema,
  showLabels: z.boolean(),
  labels: axisTextSchema,
  labelRotation: z.int().min(0).max(90),
  showLine: z.boolean(),
  min: z.number(),
  max: z.number(),
  tickInterval: z.number().positive(),
  logScale: z.boolean(),
});

export const xAxisSchema = options({
  showTitle: z.boolean(),
  title: axisTextSchema,
  showLabels: z.boolean(),
  labels: axisTextSchema,
  labelRotation: z.int().min(0).max(90),
  showLine: z.boolean(),
});

export const gridSchema = options({
  background: colorSchema,
  borderColor: colorSchema,
  showXLines: z.boolean(),
  xLineStyle: z.enum(gridLineStyles),
  xLineColor: colorSchema,
  showYLines: z.boolean(),
  yLineStyle: z.enum(gridLineStyles),
  yLineColor: colorSchema,
});

export const legendSchema = options({
  show: z.boolean(),
  position: z.enum(legendPositions),
  alignment: z.enum(textAlignments),
  alignToGrid: z.boolean(),
  maxLines: z.int().min(1),
  fontFamily: fontFamilySchema,
  fontSize: automaticFontSize,
  fontColor: colorSchema,
});

export const dataLabelsSchema = options({
  show: z.boolean(),
  type: z.enum(dataLabelTypes),
  format: z.enum(dataLabelFormats),
  compactNumbers: z.boolean(),
  decimalPrecision: z.enum(decimalPrecisions),
  fontFamily: fontFamilySchema,
  fontSize: automaticFontSize,
  fontColor: colorSchema,
  bold: z.boolean(),
  italic: z.boolean(),
  backgroundColor: colorSchema,
});

// The options of one series: the line or the bars one metric is drawn as.
// Within the group, an option that makes others appear comes before them.
export const seriesSchema = options({
  type: z.enum(seriesTypes),
  color: colorSchema,
  lineWeight: z.union([z.literal("auto"), choice(lineWeights)]),
  lineStyle: z.enum(gridLineStyles),
  gradient: z.boolean(),
  cumulative: z.boolean(),
  showPoints: z.boolean(),
  stepped: z.boolean(),
  // The side the series is measured on. A chart draws a right axis only
  // while a series is on it.
  axis: z.enum(axisSides),
  dataLabels: options({
    show: z.boolean(),
    compactNumbers: z.boolean(),
    decimalPrecision: z.enum(decimalPrecisions),
    fontFamily: fontFamilySchema,
    fontSize: automaticFontSize,
    fontColor: colorSchema,
    bold: z.boolean(),
    italic: z.boolean(),
    backgroundColor: colorSchema,
  }),
  trendline: options({
    type: z.enum(trendlineTypes),
    weight: choice(lineWeights),
    style: z.enum(gridLineStyles),
    color: colorSchema,
    // The number of points a moving average takes in.
    period: z.int().min(2),
  }),
});

const referenceLabel = {
  showLabel: z.boolean(),
  label: z.string(),
  showValueInLabel: z.boolean(),
};

// Lines drawn across the chart at a value. The type comes first: what it is
// decides which of the options after it the line has.
export const referenceLinesSchema = z.array(
  options({
    ...referenceLabel,
    type: z.enum(referenceLineTypes),
    // For a line at a constant.
    axis: z.enum(axisSides),
    value: z.number(),
    // For a line worked out from a metric, which is the chart's first.
    calculation: z.enum(referenceLineCalculations),
    weight: choice(lineWeights),
    style: z.enum(gridLineStyles),
    color: colorSchema,
  }),
);

// Bands shaded across the chart between two values.
export const referenceBandsSchema = z.array(
  options({
    ...referenceLabel,
    axis: z.enum(axisSides),
    from: z.number(),
    to: z.number(),
    lineWeight: choice(lineWeights),
    lineStyle: z.enum(gridLineStyles),
    lineColor: colorSchema,
    fillColor: colorSchema,
    opacity: choice(opacities),
  }),
);
