import type { Step } from "./plan";

export type BuildReport = { components: ComponentReport[] };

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
      count +
      (component.placed.ok ? 0 : 1) +
      component.steps.filter((step) => !step.outcome.ok).length,
    0,
  );
}
