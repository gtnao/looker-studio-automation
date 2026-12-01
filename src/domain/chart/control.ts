import { z } from "zod";
import { componentBaseSchema } from "./base";
import {
  checkboxLabelPositions,
  controlDecimalPrecisions,
  controlLabelPositions,
  controlPaddings,
  controlValueCounts,
  dateControlFontSizes,
  searchTypes,
  sliderModes,
} from "./choices";
import { chartFamilies } from "./kind";
import { choice, options } from "./options";
import { sortSchema } from "./sort";
import {
  backgroundSchema,
  colorSchema,
  fontFamilySchema,
  fontSizeSchema,
} from "./style";

// The controls a viewer filters the report with. A control filters by the
// field it is given, across the charts on its page that share its data
// source.

export type ListControlOptions = Pick<
  z.infer<typeof listControlSchema>,
  "setup" | "style"
>;
export type SearchControlOptions = Pick<
  z.infer<typeof searchControlSchema>,
  "setup" | "style"
>;
export type SliderOptions = Pick<
  z.infer<typeof sliderSchema>,
  "setup" | "style"
>;
export type CheckboxOptions = Pick<
  z.infer<typeof checkboxSchema>,
  "setup" | "style"
>;
export type DateRangeControlOptions = Pick<
  z.infer<typeof dateRangeControlSchema>,
  "style"
>;
export type DimensionControlOptions = Pick<
  z.infer<typeof dimensionControlSchema>,
  "style"
>;

const headerSchema = options({
  fontColor: colorSchema,
  color: colorSchema,
  fontFamily: fontFamilySchema,
});

const paddingSchema = options({
  centerVertically: z.boolean(),
  left: choice(controlPaddings),
  right: choice(controlPaddings),
});

const controlBase = {
  dataSource: z.string().min(1),
  // The field the control filters by.
  controlField: z.string().min(1),
  dateRangeDimension: z.string().min(1).optional(),
};

export const listControlSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.list_control),
  ...controlBase,
  // The metric shown beside each value, and the values are ordered by.
  metric: z.string().min(1).optional(),
  sort: sortSchema.optional(),
  setup: options({
    // The values chosen when the report opens, separated by commas.
    defaultValue: z.string(),
    showMetricValue: z.boolean(),
    compactNumbers: z.boolean(),
    decimalPrecision: z.enum(controlDecimalPrecisions),
    valueCount: choice(controlValueCounts),
  }).optional(),
  style: options({
    singleSelect: z.boolean(),
    // The editor offers this only while singleSelect is on.
    allowSelectAll: z.boolean(),
    showSearch: z.boolean(),
    fontColor: colorSchema,
    // For a dropdown list: the size of the button's text.
    fontSize: fontSizeSchema,
    itemFontSize: fontSizeSchema,
    header: headerSchema,
    checkbox: options({
      color: colorSchema,
      borderColor: colorSchema,
      dividerColor: colorSchema,
    }),
    // For a dropdown list.
    padding: paddingSchema,
    background: backgroundSchema,
  }).optional(),
});

export const searchControlSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.search_control),
  ...controlBase,
  setup: options({
    searchType: z.enum(searchTypes),
    defaultValue: z.string(),
  }).optional(),
  style: options({
    autoWidth: z.boolean(),
    // The width of the box, for one whose width is not automatic.
    width: z.int().min(1),
    labelPosition: z.enum(controlLabelPositions),
    focusColor: colorSchema,
    fontColor: colorSchema,
    fontSize: fontSizeSchema,
    background: backgroundSchema,
  }).optional(),
});

export const sliderSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.slider),
  ...controlBase,
  setup: options({
    defaultValue: z.string(),
  }).optional(),
  style: options({
    labelPosition: z.enum(controlLabelPositions),
    mode: z.enum(sliderModes),
    min: z.number(),
    max: z.number(),
    stepSize: z.number().positive(),
    showTicks: z.boolean(),
    tickInterval: z.number().positive(),
    showTextBoxes: z.boolean(),
    fontColor: colorSchema,
    thumbColor: colorSchema,
    trackFillColor: colorSchema,
    trackBackgroundColor: colorSchema,
    background: backgroundSchema,
  }).optional(),
});

export const checkboxSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.checkbox),
  ...controlBase,
  setup: options({
    defaultValue: z.string(),
  }).optional(),
  style: options({
    labelPosition: z.enum(checkboxLabelPositions),
    fontColor: colorSchema,
    fontSize: fontSizeSchema,
    checkboxColor: colorSchema,
    borderColor: colorSchema,
    checkmarkColor: colorSchema,
    background: backgroundSchema,
  }).optional(),
});

// Sets the dates of the charts on its page. It has no data of its own: the
// dates it starts on are its `dateRange`.
export const dateRangeControlSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.date_range_control),
  style: options({
    fontColor: colorSchema,
    fontSize: z.union([z.literal("auto"), choice(dateControlFontSizes)]),
    header: options({ fontColor: colorSchema, color: colorSchema }),
    padding: paddingSchema,
    background: backgroundSchema,
  }).optional(),
});

// Lets a viewer swap the dimension of the charts on its page for one of
// these.
export const dimensionControlSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.dimension_control),
  dataSource: z.string().min(1),
  dimensions: z.array(z.string().min(1)).min(1),
  style: options({
    fontColor: colorSchema,
    fontSize: choice(dateControlFontSizes),
    header: headerSchema,
    padding: paddingSchema,
    background: backgroundSchema,
  }).optional(),
});
