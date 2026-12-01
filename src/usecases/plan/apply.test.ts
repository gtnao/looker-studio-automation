import { describe, expect, it } from "vitest";
import type { Plan } from "@/domain/plan";
import { createFakeEditor } from "@/tests/fake-editor";
import { applyPlan } from "./apply";

const plan: Plan = {
  names: [],
  report: [{ kind: "setOption", path: ["layout", "gridSize"], value: 50 }],
  pages: [
    {
      steps: [],
      components: [
        {
          id: "sales",
          chart: "table",
          rect: { x: 0, y: 0, width: 500, height: 300 },
          steps: [
            { kind: "bindDataSource", dataSource: "orders" },
            { kind: "setFields", slot: "dimension", fields: ["Category"] },
          ],
        },
      ],
    },
  ],
};

describe("applyPlan", () => {
  it("reports every step of a chart the editor accepts", async () => {
    const { editor } = createFakeEditor();

    const result = await applyPlan({ deps: { editor }, input: { plan } });

    expect(result.report).toEqual({
      report: [
        {
          step: { kind: "setOption", path: ["layout", "gridSize"], value: 50 },
          outcome: { ok: true },
        },
      ],
      components: [
        {
          id: "sales",
          placed: { ok: true },
          drawn: { ok: true },
          steps: [
            {
              step: { kind: "bindDataSource", dataSource: "orders" },
              outcome: { ok: true },
            },
            {
              step: {
                kind: "setFields",
                slot: "dimension",
                fields: ["Category"],
              },
              outcome: { ok: true },
            },
          ],
        },
      ],
    });
  });

  it("goes on to the next step when the editor refuses one", async () => {
    const { editor, calls } = createFakeEditor({ refuse: ["bindDataSource"] });

    const result = await applyPlan({ deps: { editor }, input: { plan } });

    expect(
      result.report.components[0]?.steps.map((step) => step.outcome),
    ).toEqual([{ ok: false, message: "bindDataSource refused" }, { ok: true }]);
    expect(calls.map((call) => call.method)).toEqual([
      "setReportOption",
      "addChart",
      "bindDataSource",
      "setFields",
      "checkDrawn",
    ]);
  });

  it("runs no step of a chart that could not be placed", async () => {
    const { editor, calls } = createFakeEditor({ refuse: ["addChart"] });

    const result = await applyPlan({ deps: { editor }, input: { plan } });

    expect(result.report.components).toEqual([
      {
        id: "sales",
        placed: { ok: false, message: "addChart refused" },
        steps: [],
        drawn: { ok: false, message: "The chart was not placed" },
      },
    ]);
    expect(calls.map((call) => call.method)).toEqual([
      "setReportOption",
      "addChart",
    ]);
  });

  it("reports a chart that took every step and shows an error", async () => {
    const { editor } = createFakeEditor({ refuse: ["checkDrawn"] });

    const result = await applyPlan({ deps: { editor }, input: { plan } });

    expect(result.report.components[0]?.drawn).toEqual({
      ok: false,
      message: "checkDrawn refused",
    });
  });
});
