import type { ChartKind } from "./chart/kind";
import type { OptionPath, OptionValue } from "./chart/options";
import type { Sort, SortTarget } from "./chart/sort";
import type { Component, Dashboard } from "./dashboard";
import { placementLayout } from "./layout";
import type { Rect } from "./rect";

export type Plan = { report: ReportStep[]; pages: PagePlan[] };

// A step on the report as a whole, taken before any page is drawn.
export type ReportStep = Extract<Step, { kind: "setOption" }>;

export type PagePlan = { components: ComponentPlan[] };

export type ComponentPlan = {
  id: string;
  chart: ChartKind;
  rect: Rect;
  steps: Step[];
};

export type Step =
  | { kind: "bindDataSource"; dataSource: string }
  | { kind: "setFields"; slot: FieldSlot; fields: string[] }
  | { kind: "setSort"; target: SortTarget; sorts: Sort[] }
  | { kind: "setRanges"; ranges: number[] }
  | { kind: "setOption"; path: OptionPath; value: OptionValue };

export type FieldSlot = (
  | (typeof fieldProperties)[number]
  | (typeof gatedFieldProperties)[number]
)["slot"];

export function planDashboard(dashboard: Dashboard): Plan {
  return {
    report: optionSteps(["layout"], placementLayout),
    pages: dashboard.pages.map((page) => ({
      components: page.components.map(planComponent),
    })),
  };
}

function planComponent(component: Component): ComponentPlan {
  return {
    id: component.id,
    chart: component.type,
    rect: component.rect,
    steps: [
      // The data source comes first: the fields a chart offers are the fields
      // of its data source.
      { kind: "bindDataSource", dataSource: component.dataSource },
      ...fieldProperties.flatMap((property) => fieldSteps(component, property)),
      // Sorting follows the fields: a chart sorts by what it shows.
      ...sortSteps(component),
      ...rangeSteps(component),
      ...optionSteps(["setup"], "setup" in component ? component.setup : null),
      // These fields appear once the option that calls for them is on.
      ...gatedFieldProperties.flatMap((property) =>
        fieldSteps(component, property),
      ),
      ...optionSteps(["style"], component.style),
    ],
  };
}

function fieldSteps(
  component: Component,
  { property, slot }: { property: string; slot: FieldSlot },
): Step[] {
  const fields = (component as Record<string, unknown>)[property];
  if (fields == null) {
    return [];
  }
  return [
    {
      kind: "setFields",
      slot,
      fields: (Array.isArray(fields) ? fields : [fields]) as string[],
    },
  ];
}

function sortSteps(component: Component): Step[] {
  return sortProperties.flatMap(({ property, target }) => {
    const sort = (component as Record<string, unknown>)[property];
    if (sort == null) {
      return [];
    }
    const sorts = (Array.isArray(sort) ? sort : [sort]) as Sort[];
    return [{ kind: "setSort", target, sorts }];
  });
}

function rangeSteps(component: Component): Step[] {
  return "ranges" in component && component.ranges != null
    ? [{ kind: "setRanges", ranges: component.ranges }]
    : [];
}

// One step for each option the definition sets, in the order the schema
// declares them (the order parsing leaves the keys in).
function optionSteps(path: OptionPath, node: unknown): ReportStep[] {
  if (node == null) {
    return [];
  }
  if (Array.isArray(node)) {
    return node.flatMap((item, index) => optionSteps([...path, index], item));
  }
  if (typeof node === "object") {
    return Object.entries(node).flatMap(([key, value]) =>
      optionSteps([...path, key], value),
    );
  }
  if (
    typeof node === "boolean" ||
    typeof node === "string" ||
    typeof node === "number"
  ) {
    return [{ kind: "setOption", path, value: node }];
  }
  throw new Error(`An option cannot be ${typeof node}`);
}

// The properties of a definition that hold fields, in the order their steps
// run, and the slot of the chart each fills. A property holds one field or a
// list of them.
export const fieldProperties = [
  { property: "dimensions", slot: "dimension" },
  { property: "dimension", slot: "dimension" },
  { property: "breakdownDimension", slot: "breakdownDimension" },
  { property: "metrics", slot: "metric" },
  { property: "metric", slot: "metric" },
  { property: "metricX", slot: "metricX" },
  { property: "metricY", slot: "metricY" },
  { property: "metricSize", slot: "metricSize" },
  { property: "colorMetric", slot: "colorMetric" },
  { property: "secondaryLabelMetric", slot: "secondaryLabelMetric" },
  { property: "sparklineDimension", slot: "sparklineDimension" },
  { property: "dateRangeDimension", slot: "dateRangeDimension" },
] as const;

export const gatedFieldProperties = [
  { property: "drillDownDimensions", slot: "dimension" },
  { property: "optionalMetrics", slot: "optionalMetric" },
  { property: "comparisonMetric", slot: "comparisonMetric" },
  { property: "colorDimension", slot: "colorDimension" },
] as const;

export const sortProperties = [
  { property: "sort", target: "primary" },
  { property: "secondarySort", target: "secondary" },
] as const;
