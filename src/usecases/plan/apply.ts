import type {
  BuildReport,
  ComponentReport,
  StepReport,
} from "@/domain/build-report";
import type { ComponentPlan, Plan, Step } from "@/domain/plan";
import type { ComponentHandle, Editor, EditorResult } from "@/ports/editor";
import type { UsecaseResult } from "../_helpers/result";

type Args = {
  deps: { editor: Editor };
  input: { plan: Plan };
};

type Result = UsecaseResult<never, { report: BuildReport }>;

export async function applyPlan({ deps, input }: Args): Promise<Result> {
  const report: StepReport[] = [];
  for (const step of input.plan.report) {
    const outcome = await deps.editor.setReportOption(step);
    report.push({ step, outcome });
  }
  const components: ComponentReport[] = [];
  for (const page of input.plan.pages) {
    for (const component of page.components) {
      components.push(await applyComponent(deps.editor, component));
    }
  }
  return { ok: true, report: { report, components } };
}

async function applyComponent(
  editor: Editor,
  plan: ComponentPlan,
): Promise<ComponentReport> {
  const placed = await editor.addChart({ chart: plan.chart, rect: plan.rect });
  if (!placed.ok) {
    return { id: plan.id, placed, steps: [] };
  }
  const steps: StepReport[] = [];
  for (const step of plan.steps) {
    // A step that fails is recorded and the rest still run: one option the
    // editor refuses should not cost the whole component.
    const outcome = await applyStep(editor, placed.component, step);
    steps.push({ step, outcome });
  }
  return { id: plan.id, placed: { ok: true }, steps };
}

function applyStep(
  editor: Editor,
  component: ComponentHandle,
  step: Step,
): Promise<EditorResult> {
  switch (step.kind) {
    case "bindDataSource":
      return editor.bindDataSource({ component, dataSource: step.dataSource });
    case "setFields":
      return editor.setFields({
        component,
        slot: step.slot,
        fields: step.fields,
      });
    case "setSort":
      return editor.setSort({
        component,
        target: step.target,
        sorts: step.sorts,
      });
    case "setRanges":
      return editor.setRanges({ component, ranges: step.ranges });
    case "setOption":
      return editor.setOption({
        component,
        path: step.path,
        value: step.value,
      });
  }
}
