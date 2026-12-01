import type { ChartFamily } from "@/domain/chart/kind";
import type { SortTarget } from "@/domain/chart/sort";
import type { FieldSlot } from "@/domain/plan";

const singleSort: SortLayout = {
  kind: "single",
  field: "sortConcept",
  direction: "sortDir",
};

const cartesianFields: Partial<Record<FieldSlot, string>> = {
  dimension: "actionConceptList",
  breakdownDimension: "breakdownDimension",
  metric: "metrics",
  optionalMetric: "actionMetricSelectorList",
  dateRangeDimension: "dateRangeDimension",
};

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
  bar: cartesianFields,
  time_series: cartesianFields,
  area: cartesianFields,
  pie: { ...cartesianFields, metric: "pieMetric" },
  combo: cartesianFields,
  scatter: {
    dimension: "actionConceptList",
    metricX: "scatterMetricx",
    metricY: "scatterMetricy",
    metricSize: "scatterMetricSize",
    dateRangeDimension: "dateRangeDimension",
  },
  bullet: {
    metric: "bulletMetric",
    optionalMetric: "actionMetricSelectorList",
    dateRangeDimension: "dateRangeDimension",
  },
  gauge: {
    metric: "metrics",
    optionalMetric: "actionMetricSelectorList",
    dateRangeDimension: "dateRangeDimension",
  },
  funnel: cartesianFields,
  waterfall: cartesianFields,
  histogram: cartesianFields,
  treemap: {
    dimension: "actionConceptList",
    metric: "treeMetric",
    colorMetric: "colorByMetric",
    colorDimension: "colorByDimension",
    secondaryLabelMetric: "secondaryLabelMetric",
    optionalMetric: "actionMetricSelectorList",
    dateRangeDimension: "dateRangeDimension",
  },
};

// How a family's setup tab lays out a sort: a numbered list that grows, or one
// sort alone in the two fields named.
export type SortLayout =
  | { kind: "numbered" }
  | { kind: "single"; field: string; direction: string };

export const sortLayouts: Record<
  ChartFamily,
  Partial<Record<SortTarget, SortLayout>>
> = {
  table: { primary: { kind: "numbered" } },
  scorecard: { primary: singleSort },
  bar: {
    primary: singleSort,
    secondary: {
      kind: "single",
      field: "secondarySortConcept",
      direction: "secondarySortDir",
    },
  },
  time_series: {},
  area: { primary: singleSort },
  pie: { primary: singleSort },
  combo: { primary: singleSort },
  scatter: { primary: singleSort },
  bullet: {},
  gauge: {},
  funnel: { primary: singleSort },
  waterfall: { primary: singleSort },
  histogram: {},
  treemap: {},
};
