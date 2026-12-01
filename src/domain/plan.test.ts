import { describe, expect, it } from "vitest";
import { componentSchema, dashboardSchema } from "./dashboard";
import {
  fieldProperties,
  gatedFieldProperties,
  planDashboard,
  sortProperties,
} from "./plan";

describe("planDashboard", () => {
  it("binds the data source before the fields that come from it", () => {
    const plan = planDashboard({
      pages: [
        {
          components: [
            {
              id: "sales",
              type: "table",
              rect: { x: 50, y: 50, width: 500, height: 300 },
              dataSource: "orders",
              dimensions: ["Category"],
              metrics: ["Sales"],
            },
          ],
        },
      ],
    });

    expect(plan.pages).toEqual([
      {
        components: [
          {
            id: "sales",
            chart: "table",
            rect: { x: 50, y: 50, width: 500, height: 300 },
            steps: [
              { kind: "bindDataSource", dataSource: "orders" },
              { kind: "setFields", slot: "dimension", fields: ["Category"] },
              { kind: "setFields", slot: "metric", fields: ["Sales"] },
            ],
          },
        ],
      },
    ]);
  });

  it("sets the editor to snap to the grid the rects lie on", () => {
    const plan = planDashboard({ pages: [{ components: [] }] });

    expect(plan.report).toEqual([
      { kind: "setOption", path: ["layout", "snapTo"], value: "grid" },
      { kind: "setOption", path: ["layout", "gridSize"], value: 50 },
      { kind: "setOption", path: ["layout", "gridPadding"], value: 0 },
      { kind: "setOption", path: ["layout", "gridOffsetX"], value: 0 },
      { kind: "setOption", path: ["layout", "gridOffsetY"], value: 0 },
    ]);
  });

  it("sets the options in the order the schema declares, not the order written", () => {
    const dashboard = dashboardSchema.parse({
      pages: [
        {
          components: [
            {
              id: "sales",
              type: "table",
              rect: { x: 50, y: 50, width: 500, height: 300 },
              dataSource: "orders",
              dimensions: ["Category"],
              metrics: ["Sales"],
              style: {
                metricColumns: [{ color: "#ff0000", type: "bar" }],
                title: { text: "Sales", show: true },
              },
              setup: { drillDown: true },
            },
          ],
        },
      ],
    });

    const steps = planDashboard(dashboard).pages[0]?.components[0]?.steps;

    expect(steps?.slice(3)).toEqual([
      { kind: "setOption", path: ["setup", "drillDown"], value: true },
      { kind: "setOption", path: ["style", "title", "show"], value: true },
      { kind: "setOption", path: ["style", "title", "text"], value: "Sales" },
      {
        kind: "setOption",
        path: ["style", "metricColumns", 0, "type"],
        value: "bar",
      },
      {
        kind: "setOption",
        path: ["style", "metricColumns", 0, "color"],
        value: "#ff0000",
      },
    ]);
  });
});

describe("planDashboard, for a list of fields an option calls up", () => {
  it("sets the list right after the option, ahead of what depends on it", () => {
    const dashboard = dashboardSchema.parse({
      pages: [
        {
          components: [
            {
              id: "sales",
              type: "column",
              rect: { x: 50, y: 50, width: 500, height: 300 },
              dataSource: "orders",
              dimension: "Category",
              drillDownDimensions: ["Category", "Subcategory"],
              metrics: ["Sales"],
              setup: {
                metricSliders: true,
                defaultDrillDownLevel: "Subcategory",
                drillDown: true,
              },
            },
          ],
        },
      ],
    });

    const steps = planDashboard(dashboard).pages[0]?.components[0]?.steps;

    expect(steps?.slice(3)).toEqual([
      { kind: "setOption", path: ["setup", "drillDown"], value: true },
      {
        kind: "setFields",
        slot: "dimension",
        fields: ["Category", "Subcategory"],
      },
      {
        kind: "setOption",
        path: ["setup", "defaultDrillDownLevel"],
        value: "Subcategory",
      },
      { kind: "setOption", path: ["setup", "metricSliders"], value: true },
    ]);
  });
});

describe("fieldProperties", () => {
  // A property the plan does not know would be validated and then dropped.
  it.each(
    componentSchema.options.flatMap((schema) =>
      Object.keys(schema.shape).map((property) => [
        schema.shape.type.options.join("/"),
        property,
      ]),
    ),
  )("%s: the plan reads %s", (_kinds, property) => {
    const planned = [
      "id",
      "type",
      "rect",
      "dataSource",
      "ranges",
      "setup",
      "style",
      ...fieldProperties.map((field) => field.property),
      ...gatedFieldProperties.map((field) => field.property),
      ...sortProperties.map((sort) => sort.property),
    ];

    expect(planned).toContain(property);
  });
});
