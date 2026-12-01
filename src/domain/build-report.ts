import type { Step } from "./plan";

export type BuildReport = {
  report: StepReport[];
  components: ComponentReport[];
};

export type ComponentReport = {
  id: string;
  placed: Outcome;
  steps: StepReport[];
  // Whether the chart shows its data once every step has run. A chart can
  // take every option it was given and still show an error in place of data.
  drawn: Outcome;
};

export type StepReport = { step: Step; outcome: Outcome };

export type Outcome = { ok: true } | { ok: false; message: string };

export function failureCount(report: BuildReport): number {
  return report.components.reduce(
    (count, component) =>
      count +
      (component.placed.ok ? 0 : 1) +
      failed(component.steps) +
      // A chart that was not placed is one failure, not two.
      (component.placed.ok && !component.drawn.ok ? 1 : 0),
    failed(report.report),
  );
}

function failed(steps: StepReport[]): number {
  return steps.filter((step) => !step.outcome.ok).length;
}
