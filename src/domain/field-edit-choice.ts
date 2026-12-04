// What a field can be changed to where a chart uses it. This module has no
// schema in it, so the editor's side can import the lists without the
// validation library. Each list is in the order of the editor's menu.
export const aggregations = [
  "sum",
  "average",
  "count",
  "count_distinct",
  "minimum",
  "maximum",
  "median",
  "standard_deviation",
  "variance",
] as const;

export const comparisonCalculations = [
  "none",
  "percent_of_total",
  "difference_from_total",
  "percent_difference_from_total",
  "percent_of_max",
  "difference_from_max",
  "percent_difference_from_max",
] as const;

export const runningCalculations = [
  "none",
  "running_sum",
  "running_minimum",
  "running_maximum",
  "running_count",
  "running_average",
  "running_delta",
  "running_delta_percent",
] as const;

// The types a number can be shown as, besides a currency. In the order of
// the editor's menu.
export const numericTypes = ["number", "percent", "duration"] as const;

// What a date can be shown as: the whole of it, or a part. In the order of
// the editor's menu.
export const dateTypes = [
  "date",
  "date_time",
  "year",
  "year_quarter",
  "year_month",
  "iso_year_week",
  "date_hour",
  "date_hour_minute",
  "quarter",
  "month",
  "iso_week",
  "month_day",
  "day_of_week",
  "day_of_month",
  "hour",
  "minute",
] as const;

export const numberFormats = [
  "default",
  "number_0",
  "number_2",
  "percent_0",
  "percent_2",
  "financial_2",
] as const;
