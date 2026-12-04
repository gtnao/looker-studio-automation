import { describe, expect, it } from "vitest";
import type { Dashboard } from "@/domain/dashboard";
import type { Plan } from "@/domain/plan";
import type { ScriptBundler } from "@/ports/script-bundler";
import { buildScript } from "./build";

const dashboard: Dashboard = {
  theme: "simple",
  pages: [
    { name: "Sales", components: [] },
    { name: "Targets", components: [] },
  ],
};

function createFakeBundler() {
  const plans: Plan[] = [];
  const scriptBundler: ScriptBundler = {
    bundle: ({ plan }) => {
      plans.push(plan);
      return Promise.resolve("script");
    },
  };
  return { scriptBundler, plans };
}

describe("buildScript", () => {
  it("bundles the plan of only the parts named", async () => {
    const { scriptBundler, plans } = createFakeBundler();

    const result = await buildScript({
      deps: { scriptBundler },
      input: { dashboard, only: ["page:Targets"] },
    });

    expect(result).toEqual({ ok: true, script: "script" });
    expect(plans.map((plan) => plan.pages.map((page) => page.steps))).toEqual([
      [[{ kind: "addPage", name: "Targets" }]],
    ]);
  });

  it("bundles nothing for a page the definition does not have", async () => {
    const { scriptBundler, plans } = createFakeBundler();

    const result = await buildScript({
      deps: { scriptBundler },
      input: { dashboard, only: ["page:Costs"] },
    });

    expect(result).toEqual({
      ok: false,
      failure: { kind: "noSuchPage", name: "Costs" },
    });
    expect(plans).toEqual([]);
  });
});
