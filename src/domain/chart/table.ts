import { z } from "zod";
import { conditionalFormatSchema } from "../conditional-format";
import { comparisonDateRangeSchema } from "../date-range";
import { componentBaseSchema } from "./base";
import {
  alignments,
  borderStyles,
  borderWeights,
  decimalPrecisions,
  fontFamilies,
  metricColumnTypes,
  missingDataDisplays,
  rowsPerPageChoices,
  tooltipPositions,
} from "./choices";
import { chartFamilies } from "./kind";
import { choice, options } from "./options";
import { sortSchema } from "./sort";
import {
  backgroundSchema,
  chartHeaderSchema,
  colorSchema,
  fontFamilySchema,
  fontSizeSchema,
  titleSchema,
} from "./style";

export type Table = z.infer<typeof tableSchema>;

export const columnWidthChoices = ["fit_to_data", "even"] as const;

export type ColumnWidths = (typeof columnWidthChoices)[number];

export type TableOptions = Pick<Table, "setup" | "style">;

// Within a group, an option that makes others appear comes before them: the
// steps of a plan run in this order.
const setupSchema = options({
  drillDown: z.boolean(),
  defaultDrillDownLevel: z.string().min(1),
  optionalMetrics: z.boolean(),
  metricSliders: z.boolean(),
  rows: options({
    mode: z.enum(["pagination", "top_n"]),
    perPage: choice(rowsPerPageChoices),
    topN: z.int().min(1),
    groupOthers: z.boolean(),
    showTotals: z.boolean(),
    totalsIgnoreCanvasFilters: z.boolean(),
  }),
  interactions: options({
    crossFilter: z.boolean(),
    openLinksInNewTab: z.boolean(),
  }),
});

const styleSchema = options({
  title: titleSchema,
  orientation: z.enum(["vertical", "horizontal"]),
  header: options({
    show: z.boolean(),
    fontFamily: z.enum(["auto", ...fontFamilies]),
    fontSize: fontSizeSchema,
    fontColor: colorSchema,
    wrapText: z.boolean(),
    showFieldDescriptions: z.boolean(),
  }),
  labels: options({
    fontSize: fontSizeSchema,
    fontColor: colorSchema,
    totalsLabel: z.string(),
  }),
  colors: options({
    headerBackground: colorSchema,
    cellBorder: colorSchema,
    oddRow: colorSchema,
    evenRow: colorSchema,
  }),
  body: options({
    showRowNumbers: z.boolean(),
    autoHeight: z.boolean(),
    wrapText: z.boolean(),
    horizontalScrolling: z.boolean(),
    pinnedColumns: z.int().min(0),
    tooltipPosition: z.enum(tooltipPositions),
    missingData: z.enum(missingDataDisplays),
  }),
  footer: options({
    borderColor: colorSchema,
    borderWeight: choice(borderWeights),
    borderStyle: z.enum(borderStyles),
    compactPagination: z.boolean(),
  }),
  dimensionColumns: z.array(
    options({
      alignment: z.enum(alignments),
    }),
  ),
  metricColumns: z.array(
    options({
      type: z.enum(metricColumnTypes),
      alignment: z.enum(alignments),
      compactNumbers: z.boolean(),
      decimalPrecision: z.enum(decimalPrecisions),
      color: colorSchema,
      showNumber: z.boolean(),
      // A bar's target: a line drawn across it at a value.
      showTarget: z.boolean(),
      targetValue: z.number(),
      targetColor: colorSchema,
      // A bar's axis, drawn under the column.
      showAxis: z.boolean(),
      axisFontFamily: fontFamilySchema,
      axisFontColor: colorSchema,
      axisCompactNumbers: z.boolean(),
      axisDecimalPrecision: z.enum(decimalPrecisions),
    }),
  ),
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const tableSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.table),
  dataSource: z.string().min(1),
  dimensions: z.array(z.string().min(1)).min(1),
  metrics: z.array(z.string().min(1)).min(1),
  // The metrics a viewer may swap in. They take effect once
  // setup.optionalMetrics is on.
  optionalMetrics: z.array(z.string().min(1)).min(1).optional(),
  dateRangeDimension: z.string().min(1).optional(),
  comparisonDateRange: comparisonDateRangeSchema.optional(),
  sort: z.array(sortSchema).min(1).optional(),
  conditionalFormats: z.array(conditionalFormatSchema).min(1).optional(),
  // How wide the columns are: as wide as what they hold, or all the same.
  columnWidths: z.enum(columnWidthChoices).optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
