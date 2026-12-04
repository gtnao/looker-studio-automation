import type { Dashboard } from "@/domain/dashboard";
import { planDashboard } from "@/domain/plan";
import { readScope, type ScopeProblem } from "@/domain/scope";
import type { ScriptBundler } from "@/ports/script-bundler";
import type { UsecaseResult } from "../_helpers/result";

type Args = {
  deps: { scriptBundler: ScriptBundler };
  // `only` names the parts of the definition to build, as they are written
  // on the command line. Empty, the whole definition is built.
  // With `log`, the script writes every step to the console as it ends.
  input: { dashboard: Dashboard; only: string[]; log?: boolean };
};

type Result = UsecaseResult<ScopeProblem, { script: string }>;

export async function buildScript({ deps, input }: Args): Promise<Result> {
  const read = readScope(input.only, input.dashboard);
  if (!read.ok) {
    return { ok: false, failure: read.problem };
  }
  const plan = planDashboard(input.dashboard, read.scope);
  const script = await deps.scriptBundler.bundle({
    plan,
    log: input.log ?? false,
  });
  return { ok: true, script };
}
