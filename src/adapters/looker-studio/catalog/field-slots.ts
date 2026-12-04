import type { ChartFamily } from "@/domain/chart/kind";
import type { SortTarget } from "@/domain/chart/sort";
import type { FieldSlot } from "@/domain/plan";

const singleSort: SortLayout = {
  kind: "single",
  field: "sortConcept",
  direction: "sortDir",
};

type SlotCells = Partial<Record<FieldSlot, string | [string, string]>>;

const cartesianFields: SlotCells = {
  dimension: "actionConceptList",
  breakdownDimension: "breakdownDimension",
  metric: "metrics",
  optionalMetric: "actionMetricSelectorList",
  dateRangeDimension: "dateRangeDimension",
};

const controlFields: SlotCells = {
  controlField: "controlField",
  dateRangeDimension: "dateRangeDimension",
};

// The key of the setup field that holds each slot's fields, for the slots a
// family of charts has. Where a slot has more than one key, the editor swaps
// the field for another with the same contents when an option is set, and
// the list is whichever of them is on screen.
export const fieldSlotCells: Record<ChartFamily, SlotCells> = {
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
  sankey: {
    dimension: "defaultDimension",
    weightMetric: "sankeyWeightMetric",
    dateRangeDimension: "dateRangeDimension",
  },
  timeline: {
    rowLabel: "timelineDimensionRowLabel",
    barLabel: "timelineDimensionBarLabel",
    startTime: "timelineDimensionStartTime",
    endTime: "timelineDimensionEndTime",
    duration: "timelineDimensionDuration",
    tooltip: "timelineDimensionTooltip",
    dateRangeDimension: "dateRangeDimension",
  },
  pivot_table: {
    // The rows move to the second field while they open and shut.
    rowDimension: ["pivotTableRowDimensions", "actionConceptList"],
    columnDimension: "pivotTableColDimensions",
    metric: "metrics",
    optionalMetric: "actionMetricSelectorList",
    dateRangeDimension: "dateRangeDimension",
  },
  geo_chart: { ...cartesianFields, metric: "geoMetric" },
  google_map: {
    location: "googlemapDimension",
    connectWith: "googlemapConnectWith",
    tooltip: "googlemapTooltipDimension",
    mapColorDimension: "googlemapColorDimension",
    sizeMetric: "googlemapMetricSize",
    colorMetric: "googlemapMetricColor",
    additionalMetric: "googlemapComboAdditionalMetric",
    dateRangeDimension: "dateRangeDimension",
  },
  list_control: {
    controlField: "controlField",
    metric: "filterMetric",
    dateRangeDimension: "dateRangeDimension",
  },
  search_control: controlFields,
  slider: controlFields,
  checkbox: controlFields,
  date_range_control: {},
  dimension_control: { dimension: "actionConceptList" },
  text: {},
  shape: {},
  image: {},
};

// How a family's setup tab lays out a sort: a numbered list that grows, or one
// sort alone in the two fields named.
export type SortLayout =
  | { kind: "numbered" }
  | { kind: "single"; field: string; direction: string }
  // One sort for each of the chart's dimensions on that side, in fields named
  // by a number counted from 0 after these.
  | { kind: "levels"; field: string; direction: string };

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
  time_series: { primary: singleSort },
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
  sankey: {},
  timeline: { primary: singleSort },
  pivot_table: {
    row: { kind: "levels", field: "rowSortColumn", direction: "rowSortDir" },
    column: {
      kind: "levels",
      field: "columnSortColumn",
      direction: "columnSortDir",
    },
  },
  geo_chart: {},
  google_map: { primary: singleSort },
  list_control: { primary: singleSort },
  search_control: {},
  slider: {},
  checkbox: {},
  date_range_control: {},
  dimension_control: {},
  text: {},
  shape: {},
  image: {},
};
