import { describe, expect, it } from "vitest";
import { planDashboard } from "./plan";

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

    expect(plan).toEqual({
      pages: [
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
      ],
    });
  });
});
