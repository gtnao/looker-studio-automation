import { z } from "zod";
import { conditionalFormatSchema } from "../conditional-format";
import { componentBaseSchema } from "./base";
import {
  barScalings,
  decimalPrecisions,
  fontSizes,
  metricColumnTypes,
  missingDataDisplays,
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

export type PivotTable = z.infer<typeof pivotTableSchema>;

export type PivotTableOptions = Pick<PivotTable, "setup" | "style">;

const setupSchema = options({
  // Lets a viewer open and shut the levels of the row dimensions.
  expandCollapse: z.boolean(),
  defaultExpandLevel: z.string().min(1),
  optionalMetrics: z.boolean(),
  // A total under each group of rows, where the rows have more than one
  // dimension.
  subtotals: z.boolean(),
  rowTotals: z.boolean(),
  columnTotals: z.boolean(),
  rowLimit: z.int().min(1),
  columnLimit: z.int().min(1),
  // Gathers what a limit leaves out into one row or column. The editor has
  // these once the limit is set.
  groupOtherRows: z.boolean(),
  groupOtherColumns: z.boolean(),
  interactions: options({
    crossFilter: z.boolean(),
    openLinksInNewTab: z.boolean(),
  }),
});

const styleSchema = options({
  title: titleSchema,
  header: options({
    fontFamily: fontFamilySchema,
    fontSize: choice(fontSizes),
    fontColor: colorSchema,
    wrapColumnHeaders: z.boolean(),
    wrapRowHeaders: z.boolean(),
  }),
  colors: options({
    headerBackground: colorSchema,
    cellBorder: colorSchema,
    highlight: colorSchema,
    oddRow: colorSchema,
    evenRow: colorSchema,
  }),
  labels: options({
    fontFamily: fontFamilySchema,
    fontSize: choice(fontSizes),
    fontColor: colorSchema,
    grandTotalLabel: z.string(),
    subtotalLabel: z.string(),
  }),
  missingData: z.enum(missingDataDisplays),
  heatmapTextContrast: z.enum(textContrasts),
  // One group for each metric, in the metrics' order.
  metricColumns: z.array(
    options({
      type: z.enum(metricColumnTypes),
      compactNumbers: z.boolean(),
      decimalPrecision: z.enum(decimalPrecisions),
      color: colorSchema,
      showNumber: z.boolean(),
      barScaling: z.enum(barScalings),
    }),
  ),
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const pivotTableSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.pivot_table),
  dataSource: z.string().min(1),
  rowDimensions: z.array(z.string().min(1)).min(1),
  columnDimensions: z.array(z.string().min(1)).optional(),
  metrics: z.array(z.string().min(1)).min(1),
  // The metrics a viewer may swap in. They take effect once
  // setup.optionalMetrics is on.
  optionalMetrics: z.array(z.string().min(1)).min(1).optional(),
  dateRangeDimension: z.string().min(1).optional(),
  rowSort: sortSchema.optional(),
  // Columns sort by a metric.
  columnSort: sortSchema.optional(),
  conditionalFormats: z.array(conditionalFormatSchema).min(1).optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
