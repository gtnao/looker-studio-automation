import type { Plan } from "@/domain/plan";

export interface ScriptBundler {
  // One self-contained script that applies the plan when it runs in the
  // editor's page.
  // With `log`, the script writes every step to the console as it ends.
  bundle(args: { plan: Plan; log: boolean }): Promise<string>;
}
