import type { FieldEdit } from "@/domain/field-edit";
import {
  aggregations,
  comparisonCalculations,
  numberFormats,
  runningCalculations,
} from "@/domain/field-edit-choice";

type Choice = Exclude<
  keyof FieldEdit,
  "field" | "name" | "dataType" | "customFormat"
>;

// Where each choice is in a metric's editor: which of the editor's dropdowns
// it is, counted from the top, and the values in the order of that
// dropdown's menu. A dropdown's items carry nothing but their labels, and
// their order does not change with the editor's language.
export const fieldEditDropdowns: Record<
  Choice,
  { dropdown: number; values: readonly string[] }
> = {
  // The format comes last: a field's format starts over when the way it is
  // added up or compared changes.
  aggregation: { dropdown: 2, values: aggregations },
  comparisonCalculation: { dropdown: 3, values: comparisonCalculations },
  runningCalculation: { dropdown: 4, values: runningCalculations },
  format: { dropdown: 1, values: numberFormats },
};

// How many dropdowns the editor of a field used as a metric has. A
// dimension's has fewer, and none of the choices above.
export const metricDropdownCount = 5;

// The dropdown of the field's type: its menu opens a second one, of the
// numeric types or of the currencies.
export const dataTypeDropdown = { dropdown: 0, numeric: 0, currency: 1 };

// A dimension's menu of types is longer, and lists the kinds a date is
// shown as third.
export const dimensionTypeMenu = { items: 7, date: 2 };

// The format dropdown, whose last item opens the dialog for a pattern, and
// the dialog's parts.
export const customFormat = {
  dropdown: 1,
  dialog: "mat-dialog-container",
  apply: ".apply-btn",
};
