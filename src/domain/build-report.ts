import type { Step } from "./plan";

export type BuildReport = {
  report: StepReport[];
  components: ComponentReport[];
};

export type ComponentReport = {
  id: string;
  placed: Outcome;
  steps: StepReport[];
};

export type StepReport = { step: Step; outcome: Outcome };

export type Outcome = { ok: true } | { ok: false; message: string };

export function failureCount(report: BuildReport): number {
  return report.components.reduce(
    (count, component) =>
      count + (component.placed.ok ? 0 : 1) + failed(component.steps),
    failed(report.report),
  );
}

function failed(steps: StepReport[]): number {
  return steps.filter((step) => !step.outcome.ok).length;
}
