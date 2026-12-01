// How a filter's condition compares a field. This module has no schema in it,
// so the editor's side can import the list without the validation library.
export const valueConditions = [
  "equals",
  "contains",
  "starts_with",
  "regexp_match",
  "regexp_contains",
  "greater_or_equal",
  "greater",
  "less_or_equal",
  "less",
] as const;

export const filterConditions = [
  ...valueConditions,
  "in",
  "between",
  "is_null",
] as const;

export type FilterCondition = (typeof filterConditions)[number];
