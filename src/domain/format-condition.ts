// How a conditional format's rule compares a field. This module has no schema
// in it, so the editor's side can import the lists without the validation
// library.
export const formatValueConditions = [
  "equals",
  "not_equals",
  "greater",
  "greater_or_equal",
  "less",
  "less_or_equal",
  "contains",
  "not_contains",
  "starts_with",
  "regexp",
] as const;

export const formatEmptinessConditions = ["empty", "not_empty"] as const;

export type FormatCondition =
  | (typeof formatValueConditions)[number]
  | (typeof formatEmptinessConditions)[number];
