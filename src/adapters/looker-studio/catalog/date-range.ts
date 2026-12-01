import type {
  ComparisonPreset,
  DateRangePreset,
} from "@/domain/date-range-preset";

// The fields of the setup tab a chart's dates are set in.
export const dateRangeCells = {
  // Whether the chart takes the report's dates or its own.
  source: "dateRangeSetting",
  range: "dateRange",
  comparison: "compareDateRange",
};

// Where each ready-made range is in the picker's menu: the item of the menu,
// and for an item that opens a list, the item of that list. The positions do
// not change with the editor's language, as the labels do.
export const presetPositions: Record<DateRangePreset, [number, number?]> = {
  today: [2],
  yesterday: [3],
  this_week_from_sunday: [4, 0],
  this_week_from_sunday_to_date: [4, 1],
  this_week_from_monday: [4, 2],
  this_week_from_monday_to_date: [4, 3],
  this_month: [4, 4],
  this_month_to_date: [4, 5],
  this_quarter: [4, 6],
  this_quarter_to_date: [4, 7],
  this_year: [4, 8],
  this_year_to_date: [4, 9],
  last_7_days: [5, 0],
  last_14_days: [5, 1],
  last_28_days: [5, 2],
  last_30_days: [5, 3],
  last_week_from_sunday: [5, 4],
  last_week_from_monday: [5, 5],
  last_month: [5, 6],
  last_quarter: [5, 7],
  last_year: [5, 8],
};

export const fixedPosition = 1;

export const comparisonPositions: Record<ComparisonPreset, [number]> = {
  previous_period: [1],
  previous_year: [2],
};

export const comparisonFixedPosition = 0;

// How the editor writes a fixed range once it is set.
export function fixedRangeText(from: string, to: string): string {
  return `${from.replaceAll("-", "/")} - ${to.replaceAll("-", "/")}`;
}
