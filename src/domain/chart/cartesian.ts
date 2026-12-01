import { z } from "zod";
import {
  dataLabelFormats,
  dataLabelTypes,
  decimalPrecisions,
  fontSizes,
  gridLineStyles,
  legendPositions,
  lineWeights,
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
