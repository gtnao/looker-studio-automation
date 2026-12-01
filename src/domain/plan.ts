import type { ChartKind } from "./chart/kind";
import type { OptionPath, OptionValue } from "./chart/options";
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
  | { kind: "setOption"; path: OptionPath; value: OptionValue };

export type FieldSlot = "dimension" | "metric";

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
      { kind: "setFields", slot: "dimension", fields: component.dimensions },
      { kind: "setFields", slot: "metric", fields: component.metrics },
      ...optionSteps(["setup"], component.setup),
      ...optionSteps(["style"], component.style),
    ],
  };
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
