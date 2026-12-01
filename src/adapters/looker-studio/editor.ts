import type { Rect } from "@/domain/rect";
import type { ComponentHandle, Editor, EditorResult } from "@/ports/editor";
import { componentRect, drawChart, selectComponent } from "./canvas";
import { chartMenuLabels } from "./catalog/chart-menu";
import { fieldSlotCells } from "./catalog/field-slots";
import { chooseDataSource } from "./data-source";
import { setFieldList } from "./fields";
import { dismissOverlays } from "./overlay";
import { openTab, type PanelTab } from "./panel";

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
        await setFieldList(fieldSlotCells[component.chart][slot], fields);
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
