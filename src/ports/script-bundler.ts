import type { Plan } from "@/domain/plan";

export interface ScriptBundler {
  // One self-contained script that applies the plan when it runs in the
  // editor's page.
  bundle(args: { plan: Plan }): Promise<string>;
}
