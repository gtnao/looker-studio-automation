import type { ChartKind } from "./chart/kind";
import type { Component, Dashboard } from "./dashboard";
import type { Rect } from "./rect";

export type Plan = { pages: PagePlan[] };

export type PagePlan = { components: ComponentPlan[] };

export type ComponentPlan = {
  id: string;
  chart: ChartKind;
  rect: Rect;
  steps: Step[];
};

export type Step =
  | { kind: "bindDataSource"; dataSource: string }
  | { kind: "setFields"; slot: FieldSlot; fields: string[] };

export type FieldSlot = "dimension" | "metric";

export function planDashboard(dashboard: Dashboard): Plan {
  return {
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
    ],
  };
}
