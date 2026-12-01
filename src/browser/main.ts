import { createLookerStudioEditor } from "@/adapters/looker-studio/editor";
import { type BuildReport, failureCount } from "@/domain/build-report";
import type { Plan } from "@/domain/plan";
import { applyPlan } from "@/usecases/plan/apply";

declare global {
  // Where whoever injected the script reads the outcome from.
  var lookerStudioAutomationReport: BuildReport | undefined;
}

export async function run(plan: Plan): Promise<BuildReport> {
  globalThis.lookerStudioAutomationReport = undefined;
  const editor = createLookerStudioEditor();

  const { report } = await applyPlan({ deps: { editor }, input: { plan } });

  globalThis.lookerStudioAutomationReport = report;
  const failures = failureCount(report);
  if (failures === 0) {
    console.info("Dashboard built", report);
  } else {
    console.error(`Dashboard built with ${failures} failure(s)`, report);
  }
  return report;
}
