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
  binLabelFormats,
  dataLabelPositions,
  histogramMissingData,
  orientations,
  sortDirections,
} from "./choices";
import { chartFamilies } from "./kind";
import { options } from "./options";
import {
  backgroundSchema,
  chartHeaderSchema,
  colorSchema,
  titleSchema,
} from "./style";

export type Histogram = z.infer<typeof histogramSchema>;

export type HistogramOptions = Pick<Histogram, "setup" | "style">;

const setupSchema = options({
  // Lets the editor choose the bins, in place of a count of them.
  automaticBins: z.boolean(),
  binCount: z.int().min(1),
  // A histogram sorts by its bins, and only the direction is chosen.
  sortDirection: z.enum(sortDirections),
  interactions: options({
    crossFilter: z.boolean(),
  }),
});

const styleSchema = options({
  title: titleSchema,
  orientation: z.enum(orientations),
  barWidth: z.int().min(0).max(100),
  missingData: z.enum(histogramMissingData),
  dataLabels: dataLabelsSchema.omit({ type: true, format: true }).extend({
    position: z.enum(dataLabelPositions).optional(),
  }),
  barColor: colorSchema,
  barBorderColor: colorSchema,
  axes: axesSchema.omit({ alignBothToZero: true }),
  yAxis: yAxisSchema,
  xAxis: xAxisSchema.extend({
    binLabels: z.enum(binLabelFormats).optional(),
  }),
  grid: gridSchema,
  legend: legendSchema,
  referenceLines: referenceLinesSchema,
  referenceBands: referenceBandsSchema,
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const histogramSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.histogram),
  dataSource: z.string().min(1),
  // The number whose spread is drawn.
  dimension: z.string().min(1),
  breakdownDimension: z.string().min(1).optional(),
  dateRangeDimension: z.string().min(1).optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
