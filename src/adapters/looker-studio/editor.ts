import { familyOf } from "@/domain/chart/kind";
import type { OptionPath, OptionValue } from "@/domain/chart/options";
import type { Rect } from "@/domain/rect";
import type { ComponentHandle, Editor, EditorResult } from "@/ports/editor";
import { componentRect, drawChart, selectComponent } from "./canvas";
import { type Binding, bindingAt } from "./catalog/binding";
import { chartMenuLabels } from "./catalog/chart-menu";
import { fieldSlotCells, sortLayouts } from "./catalog/field-slots";
import { optionBindings } from "./catalog/options";
import { reportBindings } from "./catalog/report";
import { chooseDataSource } from "./data-source";
import { setFieldList } from "./fields";
import { dismissOverlays } from "./overlay";
import {
  cellNow,
  findCell,
  openTab,
  type PanelTab,
  showReportPanel,
} from "./panel";
import { setRangeList } from "./ranges";
import { setSorts } from "./sort";
import { waitFor } from "./wait";

export function createLookerStudioEditor(): Editor {
  return {
    addChart: ({ chart, rect }) =>
      attempt(async () => {
        await dismissOverlays();
        const id = await drawChart({ menuLabel: chartMenuLabels[chart], rect });
        expectRect(id, rect);
        return { component: { id, chart } };
      }),
    bindDataSource: ({ component, dataSource }) =>
      attempt(async () => {
        await focus(component, "setup");
        await chooseDataSource(dataSource);
        return {};
      }),
    setFields: ({ component, slot, fields }) =>
      attempt(async () => {
        await focus(component, "setup");
        const cell = fieldSlotCells[familyOf(component.chart)][slot];
        if (cell == null) {
          throw new Error(`A ${component.chart} has no ${slot} fields`);
        }
        await setFieldList(cell, fields);
        return {};
      }),
    setSort: ({ component, target, sorts }) =>
      attempt(async () => {
        const layout = sortLayouts[familyOf(component.chart)][target];
        if (layout == null) {
          throw new Error(`A ${component.chart} has no ${target} sort`);
        }
        await focus(component, "setup");
        await setSorts(layout, sorts);
        return {};
      }),
    setRanges: ({ component, ranges }) =>
      attempt(async () => {
        await focus(component, "setup");
        await setRangeList(ranges);
        return {};
      }),
    setOption: ({ component, path, value }) =>
      attempt(async () => {
        const binding = bindingAt(
          optionBindings[familyOf(component.chart)],
          path,
        );
        await focus(component, binding.tab);
        await applyBinding(binding, path, value);
        return {};
      }),
    setReportOption: ({ path, value }) =>
      attempt(async () => {
        const binding = bindingAt(reportBindings, path);
        await dismissOverlays();
        await showReportPanel();
        await openTab(binding.tab);
        await applyBinding(binding, path, value);
        return {};
      }),
  };
}

async function attempt<Value extends object>(
  action: () => Promise<Value>,
): Promise<EditorResult<Value>> {
  try {
    return { ok: true, ...(await action()) };
  } catch (error) {
    await dismissOverlays();
    return {
      ok: false,
      message: error instanceof Error ? error.message : String(error),
    };
  }
}

// Every step first puts the editor where it needs it, so no step depends on
// what the one before left selected or open.
async function focus(component: ComponentHandle, tab: PanelTab): Promise<void> {
  await dismissOverlays();
  await selectComponent(component.id);
  await openTab(tab);
}

async function applyBinding(
  { cell, control }: Binding<OptionValue>,
  path: OptionPath,
  value: OptionValue,
): Promise<void> {
  // The editor redraws a field after it changes, so the value is read from
  // the field as it is now, not from the element that was clicked.
  const settled = () => {
    const current = cellNow(cell);
    return current != null && reads(control, current, value);
  };
  for (let attempt = 1; ; attempt++) {
    try {
      if (!settled()) {
        await control.set(await findCell(cell), value);
      }
      await waitFor(`${path.join(".")} to read ${value}`, settled, settleWait);
      return;
    } catch (error) {
      // A field can be redrawn under the click when the option before it
      // changed what it offers, and the click is then lost.
      if (attempt === attempts) {
        throw error;
      }
    }
  }
}

// A field caught halfway through a redraw has no control to read yet.
function reads(
  control: Binding<OptionValue>["control"],
  cell: HTMLElement,
  value: OptionValue,
): boolean {
  try {
    return control.read(cell) === value;
  } catch {
    return false;
  }
}

function expectRect(id: string, rect: Rect): void {
  const actual = componentRect(id);
  if (
    actual.x !== rect.x ||
    actual.y !== rect.y ||
    actual.width !== rect.width ||
    actual.height !== rect.height
  ) {
    throw new Error(
      `The chart was placed at ${JSON.stringify(actual)}, not ${JSON.stringify(rect)}`,
    );
  }
}

const attempts = 3;
const settleWait = 3000;
