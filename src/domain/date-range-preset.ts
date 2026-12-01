// The ranges of dates the editor offers ready-made. This module has no schema
// in it, so the editor's side can import the lists without the validation
// library.
export const dateRangePresets = [
  "today",
  "yesterday",
  "this_week_from_sunday",
  "this_week_from_sunday_to_date",
  "this_week_from_monday",
  "this_week_from_monday_to_date",
  "this_month",
  "this_month_to_date",
  "this_quarter",
  "this_quarter_to_date",
  "this_year",
  "this_year_to_date",
  "last_7_days",
  "last_14_days",
  "last_28_days",
  "last_30_days",
  "last_week_from_sunday",
  "last_week_from_monday",
  "last_month",
  "last_quarter",
  "last_year",
] as const;

export type DateRangePreset = (typeof dateRangePresets)[number];

// What a chart's range can be compared with, relative to that range.
export const comparisonPresets = ["previous_period", "previous_year"] as const;

export type ComparisonPreset = (typeof comparisonPresets)[number];
