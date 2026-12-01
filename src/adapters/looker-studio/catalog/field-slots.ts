import type { ChartKind } from "@/domain/chart/kind";
import type { FieldSlot } from "@/domain/plan";

// The key of the setup field that holds each slot's fields.
export const fieldSlotCells: Record<ChartKind, Record<FieldSlot, string>> = {
  table: {
    dimension: "actionConceptList",
    metric: "metrics",
    optionalMetric: "actionMetricSelectorList",
    dateRangeDimension: "dateRangeDimension",
  },
};
