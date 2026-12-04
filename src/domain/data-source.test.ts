import { describe, expect, it } from "vitest";
import { dataSourceSchema } from "./data-source";

const table = { project: "my-project", dataset: "mart", table: "orders" };

describe("dataSourceSchema", () => {
  it("takes a field for its label, its type, or both", () => {
    const parsed = dataSourceSchema.safeParse({
      name: "orders",
      bigquery: table,
      fields: [
        { name: "order_count", label: "Orders" },
        { name: "margin", type: "percent" },
        { name: "sales", label: "Sales", type: "JPY" },
      ],
    });

    expect(parsed.success).toBe(true);
  });

  it("refuses a field listed for nothing", () => {
    const parsed = dataSourceSchema.safeParse({
      name: "orders",
      bigquery: table,
      fields: [{ name: "order_count" }],
    });

    expect(parsed.success).toBe(false);
  });
});
