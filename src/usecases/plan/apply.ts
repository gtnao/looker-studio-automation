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
    const outcome =
      step.kind === "addDataSource"
        ? await deps.editor.addDataSource({ source: step.source })
        : step.kind === "nameReport"
          ? await deps.editor.nameReport({ name: step.name })
          : step.kind === "setOption"
            ? await deps.editor.setReportOption(step)
            : await deps.editor.setValueColors({ colors: step.colors });
    report.push({ step, outcome });
    // Without one of its data sources the report's charts would be made on
    // whichever data the editor gives them, and nearly every step after
    // would fail: the plan stops here, with the report as it was.
    if (step.kind === "addDataSource" && !outcome.ok) {
      return { ok: true, report: { report, components: [] } };
    }
  }
  const components: ComponentReport[] = [];
  for (const page of input.plan.pages) {
    let turned = true;
    for (const step of page.steps) {
      const outcome = await deps.editor.addPage(
        step.name == null ? {} : { name: step.name },
      );
      turned &&= outcome.ok;
      report.push({ step, outcome });
    }
    for (const step of page.options ?? []) {
      const outcome = turned ? await deps.editor.setPageOption(step) : noPage;
      report.push({ step, outcome });
    }
    const applied: Applied[] = [];
    for (const component of page.components) {
      // Without its page, a component would be put on whichever page the
      // editor shows, among the charts of another page.
      applied.push(
        turned
          ? await applyComponent(deps.editor, component)
          : { id: component.id, placed: noPage, steps: [], component: null },
      );
    }
    // The charts are looked at once the page is done, while the editor is
    // still on it: a chart redraws after each step, and what counts is what
    // it shows once every step has run.
    for (const { component, ...rest } of applied) {
      const drawn =
        component == null
          ? notPlaced
          : await deps.editor.checkDrawn({ component });
      components.push({ ...rest, drawn });
    }
    for (const step of page.groups ?? []) {
      const handles = step.components.map(
        (id) => applied.find((one) => one.id === id)?.component,
      );
      const placed = handles.filter((handle) => handle != null);
      const outcome =
        placed.length === handles.length
          ? await deps.editor.groupComponents({ components: placed })
          : notPlaced;
      report.push({ step, outcome });
    }
  }
  for (const step of input.plan.names) {
    const outcome = await deps.editor.namePage({
      page: step.page,
      name: step.name,
    });
    report.push({ step, outcome });
  }
  return { ok: true, report: { report, components } };
}

type Applied = Omit<ComponentReport, "drawn"> & {
  component: ComponentHandle | null;
};

async function applyComponent(
  editor: Editor,
  plan: ComponentPlan,
): Promise<Applied> {
  const placed = await editor.addChart({
    chart: plan.chart,
    rect: plan.rect,
    ...(plan.imageUrl == null ? {} : { imageUrl: plan.imageUrl }),
  });
  if (!placed.ok) {
    return { id: plan.id, placed, steps: [], component: null };
  }
  const steps: StepReport[] = [];
  for (const step of plan.steps) {
    // A step that fails is recorded and the rest still run: one option the
    // editor refuses should not cost the whole component.
    const outcome = await applyStep(editor, placed.component, step);
    steps.push({ step, outcome });
  }
  return {
    id: plan.id,
    placed: { ok: true },
    steps,
    component: placed.component,
  };
}

function applyStep(
  editor: Editor,
  component: ComponentHandle,
  step: Step,
): Promise<EditorResult> {
  switch (step.kind) {
    case "addDataSource":
      return editor.addDataSource({ source: step.source });
    case "nameReport":
      return editor.nameReport({ name: step.name });
    case "bindDataSource":
      return editor.bindDataSource({ component, dataSource: step.dataSource });
    case "setText":
      return editor.setText({ component, text: step.text });
    case "setFields":
      return editor.setFields({
        component,
        slot: step.slot,
        fields: step.fields,
        ...(step.formulas == null ? {} : { formulas: step.formulas }),
      });
    case "setSort":
      return editor.setSort({
        component,
        target: step.target,
        sorts: step.sorts,
        ...(step.formulas == null ? {} : { formulas: step.formulas }),
      });
    case "setFilters":
      return editor.setFilters({ component, filters: step.filters });
    case "setDateRange":
      return editor.setDateRange({ component, range: step.range });
    case "setComparisonDateRange":
      return editor.setComparisonDateRange({ component, range: step.range });
    case "editField":
      return editor.editField({ component, edit: step.edit });
    case "setRanges":
      return editor.setRanges({ component, ranges: step.ranges });
    case "setConditionalFormats":
      return editor.setConditionalFormats({ component, formats: step.formats });
    case "group":
      return Promise.resolve(notGrouped);
    case "resizeColumns":
      return editor.resizeColumns({ component, widths: step.widths });
    case "makeReportLevel":
      return editor.makeReportLevel({ component });
    case "setPageOption":
      return editor.setPageOption({ path: step.path, value: step.value });
    case "setValueColors":
      return editor.setValueColors({ colors: step.colors });
    case "addPage":
      return editor.addPage(step.name == null ? {} : { name: step.name });
    case "namePage":
      return editor.namePage({ page: step.page, name: step.name });
    case "setOption":
      return editor.setOption({
        component,
        path: step.path,
        value: step.value,
      });
  }
}

// A group is of several components: it is not a step of one.
const notGrouped = {
  ok: false,
  message: "A group is made of a page's components, not of one",
} as const;
const noPage = { ok: false, message: "The page was not added" } as const;
const notPlaced = { ok: false, message: "The chart was not placed" } as const;
