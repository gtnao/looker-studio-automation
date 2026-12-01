import type { ChartFamily } from "@/domain/chart/kind";
import type { FieldSlot } from "@/domain/plan";

// The key of the setup field that holds each slot's fields, for the slots a
// family of charts has.
export const fieldSlotCells: Record<
  ChartFamily,
  Partial<Record<FieldSlot, string>>
> = {
  table: {
    dimension: "actionConceptList",
    metric: "metrics",
    optionalMetric: "actionMetricSelectorList",
    dateRangeDimension: "dateRangeDimension",
  },
  scorecard: {
    dimension: "dimensions",
    metric: "metrics",
    optionalMetric: "actionMetricSelectorList",
    sparklineDimension: "sparklineDimension",
    comparisonMetric: "targetMetric",
    dateRangeDimension: "dateRangeDimension",
  },
};

// How a family's setup tab lays out its sorts: a numbered list that grows, or
// one sort alone.
export const sortLayouts: Record<ChartFamily, "numbered" | "single"> = {
  table: "numbered",
  scorecard: "single",
};
