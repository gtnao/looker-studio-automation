import type { Dashboard } from "@/domain/dashboard";
import { planDashboard } from "@/domain/plan";
import type { ScriptBundler } from "@/ports/script-bundler";
import type { UsecaseResult } from "../_helpers/result";

type Args = {
  deps: { scriptBundler: ScriptBundler };
  input: { dashboard: Dashboard };
};

type Result = UsecaseResult<never, { script: string }>;

export async function buildScript({ deps, input }: Args): Promise<Result> {
  const plan = planDashboard(input.dashboard);
  const script = await deps.scriptBundler.bundle({ plan });
  return { ok: true, script };
}
