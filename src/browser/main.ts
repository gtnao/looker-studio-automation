import { createLookerStudioEditor } from "@/adapters/looker-studio/editor";
import { observeWaits } from "@/adapters/looker-studio/wait";
import { type BuildReport, failureCount } from "@/domain/build-report";
import type { Plan } from "@/domain/plan";
import type { Editor } from "@/ports/editor";
import { applyPlan } from "@/usecases/plan/apply";

// One call to the editor: what it was, how long it took, and what it waited
// for inside that time. Read from the console to see where a build's time
// went, and shown while the build runs so that a wait is told from a hang.
type StepTrace = {
  number: number;
  method: string;
  // What the step was about: a chart's kind, an option's path, a name.
  about: string;
  startedAt: number;
  milliseconds: number | null;
  ok: boolean | null;
  waits: Record<string, number>;
};

// Where the time went, by the editor's methods.
type Timings = Record<string, { calls: number; milliseconds: number }>;

declare global {
  var lookerStudioAutomationSteps: StepTrace[] | undefined;
  var lookerStudioAutomationTimings: Timings | undefined;
  // Where whoever injected the script reads the outcome from.
  var lookerStudioAutomationReport: BuildReport | undefined;
}

// The calls the plan will make of the editor: each component is placed and
// looked at besides its own steps.
function callCount(plan: Plan): number {
  return (
    plan.report.length +
    plan.names.length +
    plan.pages.reduce(
      (count, page) =>
        count +
        page.steps.length +
        (page.options?.length ?? 0) +
        (page.groups?.length ?? 0) +
        page.components.reduce(
          (inPage, component) => inPage + component.steps.length + 2,
          0,
        ),
      0,
    )
  );
}

function aboutOf(args: Record<string, unknown>): string {
  const component = args.component as { chart?: string } | undefined;
  const source = args.source as { name?: string } | undefined;
  const path = Array.isArray(args.path) ? args.path.join(".") : args.path;
  return [
    args.chart ?? component?.chart,
    source?.name,
    args.name,
    path,
    args.slot,
  ]
    .filter((part) => part != null)
    .join(" ");
}

function traced(editor: Editor, total: number, log: boolean): Editor {
  const steps: StepTrace[] = [];
  const timings: Timings = {};
  globalThis.lookerStudioAutomationSteps = steps;
  globalThis.lookerStudioAutomationTimings = timings;
  const began = performance.now();
  let current: StepTrace | null = null;
  let waitingFor: { what: string; since: number } | null = null;
  let failures = 0;

  observeWaits({
    began: (what) => {
      waitingFor = { what, since: performance.now() };
    },
    ended: (what, milliseconds) => {
      waitingFor = null;
      if (current != null) {
        current.waits[what] = Math.round(
          (current.waits[what] ?? 0) + milliseconds,
        );
      }
    },
  });

  const badge = document.createElement("div");
  badge.style.cssText =
    "position:fixed;left:8px;bottom:8px;z-index:2147483647;pointer-events:none;" +
    "padding:6px 10px;border-radius:6px;background:rgba(32,33,36,.88);color:#fff;" +
    "font:12px/1.5 Roboto,sans-serif;white-space:pre";
  document.body.append(badge);
  const seconds = (milliseconds: number) => (milliseconds / 1000).toFixed(1);
  const show = () => {
    const now = performance.now();
    const lines = [
      `${steps.length} / ${total} steps, ${seconds(now - began)}s, ${failures} failed`,
    ];
    if (current != null && current.milliseconds == null) {
      lines.push(
        `${current.method} ${current.about} (${seconds(now - current.startedAt)}s)`,
      );
      if (waitingFor != null) {
        lines.push(
          `waiting for ${waitingFor.what} (${seconds(now - waitingFor.since)}s)`,
        );
      }
    }
    badge.textContent = lines.join("\n");
  };
  const ticking = setInterval(show, 200);

  const proxy = new Proxy(editor, {
    get: (target, method: keyof Editor) => {
      const call = target[method] as (
        args: never,
      ) => Promise<{ ok: boolean; message?: string }>;
      return async (args: never) => {
        const step: StepTrace = {
          number: steps.length + 1,
          method,
          about: aboutOf(args),
          startedAt: Math.round(performance.now() - began),
          milliseconds: null,
          ok: null,
          waits: {},
        };
        steps.push(step);
        current = step;
        const started = performance.now();
        try {
          const result = await call(args);
          step.ok = result.ok;
          if (!result.ok) {
            failures++;
            console.warn(
              `${step.number}/${total} ${method} ${step.about} failed: ${result.message}`,
            );
          }
          return result;
        } finally {
          step.milliseconds = Math.round(performance.now() - started);
          const before = timings[method] ?? { calls: 0, milliseconds: 0 };
          timings[method] = {
            calls: before.calls + 1,
            milliseconds: before.milliseconds + step.milliseconds,
          };
          if (log || step.milliseconds >= slowStep) {
            const waits = Object.entries(step.waits)
              .map(([what, waited]) => `${what} ${seconds(waited)}s`)
              .join(", ");
            console.info(
              `[${seconds(performance.now() - began)}s] ${step.number}/${total} ${method} ${step.about}: ${seconds(step.milliseconds)}s${waits === "" ? "" : ` (waited for ${waits})`}`,
            );
          }
        }
      };
    },
  });
  finish = () => {
    clearInterval(ticking);
    observeWaits(null);
    show();
    // The outcome stays on screen for a while, then leaves the report clean.
    setTimeout(() => badge.remove(), badgeStay);
  };
  return proxy;
}

let finish: () => void = () => {};

export async function run(
  plan: Plan,
  options: { log?: boolean } = {},
): Promise<BuildReport> {
  globalThis.lookerStudioAutomationReport = undefined;
  const editor = traced(
    createLookerStudioEditor(),
    callCount(plan),
    options.log === true,
  );

  try {
    const { report } = await applyPlan({ deps: { editor }, input: { plan } });

    globalThis.lookerStudioAutomationReport = report;
    const failures = failureCount(report);
    if (failures === 0) {
      console.info("Dashboard built", report);
    } else {
      console.error(`Dashboard built with ${failures} failure(s)`, report);
    }
    return report;
  } finally {
    finish();
  }
}

// A step that takes this long is written to the console with its waits.
const slowStep = 3000;

const badgeStay = 60000;
