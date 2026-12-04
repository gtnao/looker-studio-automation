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
        steps: [],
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
      { kind: "setOption", path: ["layout", "gridSize"], value: 10 },
      { kind: "setOption", path: ["layout", "gridPadding"], value: 0 },
      { kind: "setOption", path: ["layout", "gridOffsetX"], value: 0 },
      { kind: "setOption", path: ["layout", "gridOffsetY"], value: 0 },
    ]);
  });

  it("names the report before anything else of its settings", () => {
    const dashboard = dashboardSchema.parse({
      title: "Sales",
      theme: "simple",
      pages: [{ components: [] }],
    });

    expect(planDashboard(dashboard).report[0]).toEqual({
      kind: "nameReport",
      name: "Sales",
    });
  });

  it("sets how the report looks to a viewer after the layout", () => {
    const plan = planDashboard(
      dashboardSchema.parse({
        viewMode: { navigation: "tab", margin: false },
        pages: [{ components: [] }],
      }),
    );

    expect(plan.report.slice(5)).toEqual([
      { kind: "setOption", path: ["viewMode", "navigation"], value: "tab" },
      { kind: "setOption", path: ["viewMode", "margin"], value: false },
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

describe("planDashboard, for a chart that names filters", () => {
  const table = {
    id: "sales",
    type: "table" as const,
    rect: { x: 50, y: 50, width: 500, height: 300 },
    dataSource: "orders",
    dimensions: ["Category"],
    metrics: ["Sales"],
  };

  it("carries each filter whole, as rows of alternatives", () => {
    const plan = planDashboard({
      filters: [
        {
          name: "Large or online",
          all: [
            { field: "Sales", condition: "greater", value: 100 },
            {
              any: [
                { field: "Channel", condition: "equals", value: "Online" },
                { field: "Channel", condition: "is_null" },
              ],
            },
          ],
        },
      ],
      pages: [{ components: [{ ...table, filters: ["Large or online"] }] }],
    });

    expect(plan.pages[0]?.components[0]?.steps).toEqual([
      { kind: "bindDataSource", dataSource: "orders" },
      { kind: "setFields", slot: "dimension", fields: ["Category"] },
      { kind: "setFields", slot: "metric", fields: ["Sales"] },
      {
        kind: "setFilters",
        filters: [
          {
            name: "Large or online",
            rows: [
              [{ field: "Sales", condition: "greater", value: 100 }],
              [
                { field: "Channel", condition: "equals", value: "Online" },
                { field: "Channel", condition: "is_null" },
              ],
            ],
          },
        ],
      },
    ]);
  });
});

describe("planDashboard, for a chart with dates of its own", () => {
  it("sets the comparison after the range it is relative to", () => {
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
              comparisonDateRange: { preset: "previous_year" },
              dateRange: { from: "2024-01-01", to: "2024-12-31" },
            },
          ],
        },
      ],
    });

    expect(plan.pages[0]?.components[0]?.steps.slice(3)).toEqual([
      {
        kind: "setDateRange",
        range: { from: "2024-01-01", to: "2024-12-31" },
      },
      { kind: "setComparisonDateRange", range: { preset: "previous_year" } },
    ]);
  });
});

describe("planDashboard, for a report of several pages", () => {
  it("adds each page after the first, and names the pages last", () => {
    const plan = planDashboard({
      pages: [
        { name: "Sales", components: [] },
        { components: [] },
        { name: "Traffic", components: [] },
      ],
    });

    expect({ pages: plan.pages, names: plan.names }).toEqual({
      pages: [
        { steps: [], components: [] },
        { steps: [{ kind: "addPage" }], components: [] },
        { steps: [{ kind: "addPage" }], components: [] },
      ],
      names: [
        { kind: "namePage", page: 1, name: "Sales" },
        { kind: "namePage", page: 3, name: "Traffic" },
      ],
    });
  });
});

describe("dashboardSchema", () => {
  const table = {
    id: "sales",
    type: "table",
    rect: { x: 50, y: 50, width: 500, height: 300 },
    dataSource: "orders",
    dimensions: ["Category"],
    metrics: ["Sales"],
  };

  it("refuses a chart that names a filter the report does not define", () => {
    const parsed = dashboardSchema.safeParse({
      pages: [{ components: [{ ...table, filters: ["Large"] }] }],
    });

    expect(parsed.error?.issues.map((issue) => issue.message)).toEqual([
      "No filter is named Large",
    ]);
  });

  it("refuses two filters of one name", () => {
    const filter = {
      name: "Large",
      all: [{ field: "Sales", condition: "greater", value: 100 }],
    };

    const parsed = dashboardSchema.safeParse({
      filters: [filter, filter],
      pages: [{ components: [table] }],
    });

    expect(parsed.error?.issues.map((issue) => issue.message)).toEqual([
      "Two filters are named Large",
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

    expect(steps?.slice(4)).toEqual([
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

describe("a chart defined without a breakdown", () => {
  it("is cleared of the one the editor gives it", () => {
    const dashboard = dashboardSchema.parse({
      pages: [
        {
          components: [
            {
              id: "users",
              type: "area",
              rect: { x: 50, y: 50, width: 500, height: 300 },
              dataSource: "traffic",
              dimension: "Date",
              metrics: ["Users"],
            },
          ],
        },
      ],
    });

    const steps = planDashboard(dashboard).pages[0]?.components[0]?.steps;

    expect(steps).toContainEqual({
      kind: "setFields",
      slot: "breakdownDimension",
      fields: [],
    });
  });
});

describe("a table told how wide its columns are", () => {
  it("is sized after its fields and style, which decide what the columns hold", () => {
    const dashboard = dashboardSchema.parse({
      pages: [
        {
          components: [
            {
              id: "orders",
              type: "table",
              rect: { x: 50, y: 50, width: 400, height: 300 },
              dataSource: "orders",
              dimensions: ["Category"],
              metrics: ["Sales"],
              columnWidths: "fit_to_data",
              style: { header: { wrapText: true } },
            },
          ],
        },
      ],
    });

    const steps = planDashboard(dashboard).pages[0]?.components[0]?.steps ?? [];

    expect(steps.at(-1)).toEqual({
      kind: "resizeColumns",
      widths: "fit_to_data",
    });
  });
});

describe("an image", () => {
  it("carries its address to where it is placed", () => {
    const dashboard = dashboardSchema.parse({
      pages: [
        {
          components: [
            {
              id: "logo",
              type: "image",
              rect: { x: 50, y: 50, width: 200, height: 100 },
              url: "https://example.com/logo.png",
            },
          ],
        },
      ],
    });

    expect(planDashboard(dashboard).pages[0]?.components[0]).toEqual({
      id: "logo",
      chart: "image",
      rect: { x: 50, y: 50, width: 200, height: 100 },
      imageUrl: "https://example.com/logo.png",
      steps: [],
    });
  });
});

describe("a group", () => {
  const page = {
    components: [
      {
        id: "panel",
        type: "rectangle",
        rect: { x: 50, y: 50, width: 300, height: 200 },
      },
      {
        id: "note",
        type: "text",
        rect: { x: 50, y: 50, width: 300, height: 50 },
        text: "Sales",
      },
    ],
  };

  it("is made once the page's components are placed", () => {
    const dashboard = dashboardSchema.parse({
      pages: [{ ...page, groups: [["panel", "note"]] }],
    });

    expect(planDashboard(dashboard).pages[0]?.groups).toEqual([
      { kind: "group", components: ["panel", "note"] },
    ]);
  });

  it("names only components of its page", () => {
    const parsed = dashboardSchema.safeParse({
      pages: [{ ...page, groups: [["panel", "missing"]] }],
    });

    expect(parsed.success).toBe(false);
  });
});

describe("a calculated field", () => {
  it("goes with the list of fields that names it", () => {
    const dashboard = dashboardSchema.parse({
      pages: [
        {
          components: [
            {
              id: "margins",
              type: "table",
              rect: { x: 50, y: 50, width: 500, height: 300 },
              dataSource: "orders",
              dimensions: ["Category"],
              metrics: ["Sales", "Margin"],
              calculatedFields: [
                {
                  name: "Margin",
                  formula: "SUM(Profit) / SUM(Sales)",
                  dataType: "percent",
                },
              ],
            },
          ],
        },
      ],
    });

    const steps = planDashboard(dashboard).pages[0]?.components[0]?.steps;

    expect(steps).toContainEqual({
      kind: "setFields",
      slot: "metric",
      fields: ["Sales", "Margin"],
      formulas: {
        Margin: { formula: "SUM(Profit) / SUM(Sales)", dataType: "percent" },
      },
    });
    expect(steps).toContainEqual({
      kind: "setFields",
      slot: "dimension",
      fields: ["Category"],
    });
  });

  it("goes with the sort that names it", () => {
    const dashboard = dashboardSchema.parse({
      pages: [
        {
          components: [
            {
              id: "categories",
              type: "pie",
              rect: { x: 50, y: 50, width: 500, height: 300 },
              dataSource: "orders",
              dimension: "Category",
              metric: "Sales",
              calculatedFields: [{ name: "Order", formula: "MIN(Rank)" }],
              sort: { field: "Order", direction: "ascending" },
            },
          ],
        },
      ],
    });

    const steps = planDashboard(dashboard).pages[0]?.components[0]?.steps;

    expect(steps).toContainEqual({
      kind: "setSort",
      target: "primary",
      sorts: [{ field: "Order", direction: "ascending" }],
      formulas: { Order: { formula: "MIN(Rank)" } },
    });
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
      "text",
      "url",
      "reportLevel",
      "columnWidths",
      "filters",
      "dateRange",
      "comparisonDateRange",
      "conditionalFormats",
      "fieldEdits",
      "calculatedFields",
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

describe("planDashboard, for a part of the definition", () => {
  const dashboard = dashboardSchema.parse({
    theme: "simple",
    canvas: { width: 1200, height: 900 },
    valueColors: { Online: "#1a73e8" },
    pages: [
      { name: "Sales", components: [] },
      {
        name: "Targets",
        components: [
          {
            id: "note",
            type: "text",
            rect: { x: 50, y: 50, width: 500, height: 100 },
            text: "Targets",
          },
        ],
      },
    ],
  });

  it("plans the settings as the whole definition does, and no page", () => {
    const plan = planDashboard(dashboard, [{ kind: "settings" }]);

    expect(plan.report).toEqual(planDashboard(dashboard).report);
    expect(plan.pages).toEqual([]);
    expect(plan.names).toEqual([]);
  });

  it("adds a page under its name, with only the layout it is placed under", () => {
    const plan = planDashboard(dashboard, [{ kind: "page", name: "Targets" }]);

    expect(plan.report).toEqual([
      { kind: "setOption", path: ["layout", "snapTo"], value: "grid" },
      { kind: "setOption", path: ["layout", "gridSize"], value: 10 },
      { kind: "setOption", path: ["layout", "gridPadding"], value: 0 },
      { kind: "setOption", path: ["layout", "gridOffsetX"], value: 0 },
      { kind: "setOption", path: ["layout", "gridOffsetY"], value: 0 },
    ]);
    expect(plan.pages).toEqual([
      {
        steps: [{ kind: "addPage", name: "Targets" }],
        components: planDashboard(dashboard).pages[1]?.components,
      },
    ]);
    // A page added to a report is named as it is added.
    expect(plan.names).toEqual([]);
  });

  it("adds the first page too: the report's own first page is left alone", () => {
    const plan = planDashboard(dashboard, [
      { kind: "settings" },
      { kind: "page", name: "Sales" },
    ]);

    expect(plan.report).toEqual(planDashboard(dashboard).report);
    expect(plan.pages).toEqual([
      { steps: [{ kind: "addPage", name: "Sales" }], components: [] },
    ]);
  });
});

describe("the definition's data sources", () => {
  const source = {
    name: "orders",
    bigquery: { project: "my-project", dataset: "mart", table: "orders" },
    fields: [{ name: "Margin", type: "percent" }],
  };
  const dashboard = dashboardSchema.parse({
    theme: "simple",
    dataSources: [source],
    pages: [{ name: "Sales", components: [] }],
  });

  it("are added before anything else of a whole definition", () => {
    expect(planDashboard(dashboard).report[0]).toEqual({
      kind: "addDataSource",
      source,
    });
  });

  it("are a part of their own, left out of the others", () => {
    expect(planDashboard(dashboard, [{ kind: "sources" }])).toEqual({
      report: [{ kind: "addDataSource", source }],
      pages: [],
      names: [],
    });
    expect(
      planDashboard(dashboard, [{ kind: "settings" }]).report.map(
        (step) => step.kind,
      ),
    ).not.toContain("addDataSource");
  });

  it("are refused when two share a name, or a public table has no project to charge", () => {
    expect(
      dashboardSchema.safeParse({
        dataSources: [source, source],
        pages: [{ components: [] }],
      }).success,
    ).toBe(false);
    expect(
      dashboardSchema.safeParse({
        dataSources: [
          {
            name: "names",
            bigquery: {
              project: "bigquery-public-data",
              dataset: "usa_names",
              table: "usa_1910_current",
            },
          },
        ],
        pages: [{ components: [] }],
      }).success,
    ).toBe(false);
  });
});

describe("a page's own options", () => {
  it("are set once the page is added, the size after the page is told to keep one", () => {
    const plan = planDashboard(
      dashboardSchema.parse({
        pages: [
          { components: [] },
          {
            backgroundColor: "#f8f9fa",
            canvas: { width: 1300, height: 1500 },
            components: [],
          },
        ],
      }),
    );

    expect(plan.pages[0]?.options).toBeUndefined();
    expect(plan.pages[1]?.options).toEqual([
      { kind: "setPageOption", path: ["backgroundColor"], value: "#f8f9fa" },
      { kind: "setPageOption", path: ["canvasSize"], value: "custom" },
      { kind: "setPageOption", path: ["canvasWidth"], value: 1300 },
      { kind: "setPageOption", path: ["canvasHeight"], value: 1500 },
    ]);
  });
});
