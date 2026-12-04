import {
  type ChartFamily,
  type ChartKind,
  familyOf,
} from "@/domain/chart/kind";
import type { OptionPath, OptionValue } from "@/domain/chart/options";
import type { Rect } from "@/domain/rect";
import type { ComponentHandle, Editor, EditorResult } from "@/ports/editor";
import { groupSelected, makeReportLevel, resizeColumns } from "./arrange";
import {
  componentError,
  componentRect,
  drawChart,
  fitRect,
  insertImage,
  reselectComponent,
  selectComponent,
  selectComponents,
} from "./canvas";
import { type Binding, bindingAt } from "./catalog/binding";
import { chartMenuLabels } from "./catalog/chart-menu";
import { fieldSlotCells, sortLayouts } from "./catalog/field-slots";
import { keepProportionsCell } from "./catalog/image";
import { optionBindings } from "./catalog/options";
import {
  pageBindings,
  pageSettingsCell,
  pagesMenu,
  reportBindings,
  systemErrorTitle,
} from "./catalog/report";
import { setConditionalFormatList } from "./conditional-formats";
import { switchControl } from "./controls";
import { chooseDataSource } from "./data-source";
import { ensureDataSource } from "./data-sources";
import { setComparisonDateRange, setDateRange } from "./date-range";
import { elements, isVisible, textOf } from "./dom";
import { editField } from "./field-edit";
import { setFieldList } from "./fields";
import { setFilterList } from "./filters";
import { closeUnexpectedDialog, dismissOverlays } from "./overlay";
import { addNamedPage, addPage, namePage, nameReport } from "./pages";
import {
  cellNow,
  fieldCount,
  findCell,
  hideReportPanel,
  openTab,
  type PanelTab,
  showItemOf,
  showReportPanel,
} from "./panel";
import { setRangeList } from "./ranges";
import { watchRequests } from "./requests";
import { setSorts } from "./sort";
import { writeText } from "./text";
import { setValueColorList } from "./value-colors";
import { onScreen, sleep, waitFor } from "./wait";

export function createLookerStudioEditor(): Editor {
  const requests = watchRequests();
  // The pivot tables given another data source than the one they came with.
  const rebound = new Set<string>();
  // When the last step that changes the report ended.
  let lastChange = Date.now();
  // For a chart whose changes the editor is slow to save, a step starts once
  // the editor has finished with the step before it, and answers once the
  // editor has saved what the step changed: a change made while the last one
  // is still being saved can leave the chart in a state the editor refuses.
  // Other charts take their steps without the wait, which doubles the time a
  // plan takes. A save the editor reports as refused fails the step either
  // way.
  const attempt = async <Value extends object>(
    chart: ChartKind | null,
    action: () => Promise<Value>,
  ): Promise<EditorResult<Value>> => {
    await onScreen();
    const waits = chart != null && slowToSave.includes(familyOf(chart));
    if (waits) {
      await requests.idle();
    }
    const result = await tryTo(action);
    if (waits) {
      await requests.idle();
    }
    lastChange = Date.now();
    const failures = requests.takeFailures();
    if (result.ok && failures.length > 0) {
      return {
        ok: false,
        message: `The editor's request failed: ${failures.join(", ")}`,
      };
    }
    return result;
  };
  // A pivot table moved to a data source the editor finds no dimension in is
  // left without a row dimension, which the editor will not save: it says so
  // in a dialog some seconds later, over the steps that give the table its
  // fields. Those fields make the table one the editor saves, so the refusal
  // is let pass here, and the dialog is shut before the next step starts.
  // The refusal can come after the editor's requests have gone quiet, so it
  // is the empty list that tells, not a request that has failed already.
  const passUnsavedPivot = async () => {
    // The lists follow the new data source a moment after its name does.
    await requests.idle();
    const refused = requests.takeFailures();
    if (refused.some((failure) => !failure.startsWith(saveRequest))) {
      throw new Error(`The editor's request failed: ${refused.join(", ")}`);
    }
    const rows = cellNow(pivotRowsCell);
    const left = rows == null || rows.querySelector(".common-chip") != null;
    if (left && refused.length === 0) {
      return;
    }
    await waitFor(
      "the editor to say the table was not saved",
      () => closeUnexpectedDialog() != null,
      refusalWait,
    ).catch(() => {});
    // The dialog takes a moment to go, and would be shut a second time.
    await waitFor(
      "the editor's dialog to shut",
      () => closeUnexpectedDialog() == null,
    );
    await requests.idle();
    const failures = requests.takeFailures();
    if (failures.some((failure) => !failure.startsWith(saveRequest))) {
      throw new Error(`The editor's request failed: ${failures.join(", ")}`);
    }
  };
  return {
    addChart: ({ chart, rect, imageUrl }) =>
      attempt(chart, async () => {
        await dismissOverlays();
        if (imageUrl != null) {
          await requests.idle();
          const id = await insertImage({
            menu: chartMenuLabels[chart],
            url: imageUrl,
            rect,
          });
          const component = { id, chart };
          // Held to the picture's proportions, the rect takes no other.
          await hideReportPanel();
          await reselectComponent(id);
          await focus(component, "setup");
          // The panel takes a moment to turn from the picture before this
          // one to the new one.
          await sleep(drawWait);
          const kept = () => {
            const cell = cellNow(keepProportionsCell);
            return cell == null || switchControl().read(cell) === true;
          };
          if (kept()) {
            await switchControl().set(
              await findCell(keepProportionsCell),
              false,
            );
            await waitFor(
              "the picture to be let out of its proportions",
              () => {
                return !kept();
              },
            );
          }
          await fitRect(id, rect);
          expectRect(id, rect);
          return { component };
        }
        // The chart before this one is left to finish redrawing: the editor
        // drops out of drawing a new chart when another redraws under it.
        await requests.idle();
        const id = await drawChart({ menu: chartMenuLabels[chart], rect });
        expectRect(id, rect);
        return { component: { id, chart } };
      }),
    bindDataSource: ({ component, dataSource }) =>
      attempt(component.chart, async () => {
        await focus(component, "setup");
        await chooseDataSource(dataSource);
        if (familyOf(component.chart) === "pivot_table") {
          await passUnsavedPivot();
          rebound.add(component.id);
        }
        return {};
      }),
    setText: ({ component, text }) =>
      attempt(component.chart, async () => {
        await focus(component, "style");
        await writeText(text);
        return {};
      }),
    setFields: ({ component, slot, fields, formulas }) =>
      attempt(component.chart, async () => {
        await focus(component, "setup");
        const cells = fieldSlotCells[familyOf(component.chart)][slot];
        if (cells == null) {
          throw new Error(`A ${component.chart} has no ${slot} fields`);
        }
        const [first, second] = typeof cells === "string" ? [cells] : cells;
        const moved = second != null && cellNow(first) == null;
        // A kind without the list has nothing to clear.
        if (fields.length === 0 && cellNow(first) == null && !moved) {
          return {};
        }
        // A pivot table given another data source goes on showing the
        // fields of the one before, which it no longer holds: a field of the
        // same name is chosen again, not taken to be in its place.
        await setFieldList(moved ? second : first, fields, formulas, {
          chosenAgain: rebound.has(component.id),
        });
        return {};
      }),
    setSort: ({ component, target, sorts, formulas }) =>
      attempt(component.chart, async () => {
        const layout = sortLayouts[familyOf(component.chart)][target];
        if (layout == null) {
          throw new Error(`A ${component.chart} has no ${target} sort`);
        }
        await focus(component, "setup");
        await setSorts(layout, sorts, formulas);
        return {};
      }),
    setFilters: ({ component, filters }) =>
      attempt(component.chart, async () => {
        await focus(component, "setup");
        await setFilterList(filters);
        return {};
      }),
    setDateRange: ({ component, range }) =>
      attempt(component.chart, async () => {
        await focus(component, "setup");
        await setDateRange(range);
        return {};
      }),
    setComparisonDateRange: ({ component, range }) =>
      attempt(component.chart, async () => {
        await focus(component, "setup");
        await setComparisonDateRange(range);
        return {};
      }),
    editField: ({ component, edit }) =>
      attempt(component.chart, async () => {
        await focus(component, "setup");
        const cells = Object.values(fieldSlotCells[familyOf(component.chart)]);
        await editField(cells.flat(), edit);
        return {};
      }),
    setRanges: ({ component, ranges }) =>
      attempt(component.chart, async () => {
        await focus(component, "setup");
        await setRangeList(ranges);
        return {};
      }),
    setConditionalFormats: ({ component, formats }) =>
      attempt(component.chart, async () => {
        await focus(component, "style");
        await setConditionalFormatList(formats);
        return {};
      }),
    resizeColumns: ({ component, widths }) =>
      attempt(component.chart, async () => {
        await dismissOverlays();
        // The columns are sized to what the table shows at that moment: a
        // table still waiting for its rows would be sized to its headers.
        await requests.idle();
        await sleep(Math.max(0, drawWait - (Date.now() - lastChange)));
        await selectComponent(component.id);
        await resizeColumns(component.id, widths);
        return {};
      }),
    makeReportLevel: ({ component }) =>
      attempt(component.chart, async () => {
        await dismissOverlays();
        await selectComponent(component.id);
        await makeReportLevel();
        return {};
      }),
    groupComponents: ({ components }) =>
      tryTo(async () => {
        await dismissOverlays();
        await requests.idle();
        await selectComponents(components.map((component) => component.id));
        await groupSelected();
        return {};
      }),
    checkDrawn: ({ component }) =>
      tryTo(async () => {
        await requests.idle();
        // The chart draws what the last request brought a moment after it.
        // A page's charts are looked at one after another, once all of them
        // have their steps, so only the first has that moment left to wait.
        await sleep(Math.max(0, drawWait - (Date.now() - lastChange)));
        const error = componentError(component.id);
        if (error != null) {
          throw new Error(`The chart shows an error: ${error}`);
        }
        return {};
      }),
    setOption: ({ component, path, value }) =>
      attempt(component.chart, async () => {
        const binding = bindingAt(
          optionBindings[familyOf(component.chart)],
          path,
        );
        await focus(component, binding.tab);
        await applyBinding(binding, path, value);
        return {};
      }),
    addPage: ({ name }) =>
      attempt(null, async () => {
        await dismissOverlays();
        await requests.idle();
        if (name == null) {
          await addPage();
        } else {
          await addNamedPage(name);
        }
        return {};
      }),
    namePage: ({ page, name }) =>
      attempt(null, async () => {
        await dismissOverlays();
        await namePage(page, name);
        return {};
      }),
    nameReport: ({ name }) =>
      attempt(null, async () => {
        await dismissOverlays();
        await nameReport(name);
        return {};
      }),
    addDataSource: ({ source }) =>
      attempt(null, async () => {
        await dismissOverlays();
        // A refusal told late, of the data source before, stands over this one.
        closeSystemError();
        await ensureDataSource(
          source,
          () => requests.takeFailures(),
          // Each field named is saved with a request of its own, one after
          // the other, a second or two apiece. A data source added before
          // they have ended has the editor's claim to it refused.
          () => requests.idle(fieldSavesLimit),
        );
        // Now and then the editor is refused the claim it lays to a data
        // source for the report, and says so in a dialog. The report holds
        // the data source all the same, with its fields as they were given:
        // the refusal is told and let pass, and the dialog is shut.
        await requests.idle(fieldSavesLimit);
        const refused = requests.takeFailures();
        const others = refused.filter(
          (failure) => !failure.startsWith(claimRequest),
        );
        if (others.length > 0) {
          throw new Error(`The editor's request failed: ${others.join(", ")}`);
        }
        if (refused.length > 0) {
          console.warn(
            `${source.name} was added, though the editor was refused: ${refused.join(", ")}`,
          );
          await sleep(dialogWait);
          closeSystemError();
        }
        return {};
      }),
    setValueColors: ({ colors }) =>
      attempt(null, async () => {
        await dismissOverlays();
        await setValueColorList(colors);
        return {};
      }),
    setPageOption: ({ path, value }) =>
      attempt(null, async () => {
        const binding = bindingAt(pageBindings, path);
        await dismissOverlays();
        await hideReportPanel();
        await showPageSettings();
        await openTab(binding.tab);
        await applyBinding(binding, path, value);
        return {};
      }),
    setReportOption: ({ path, value }) =>
      attempt(null, async () => {
        const binding = bindingAt(reportBindings, path);
        await dismissOverlays();
        await showReportPanel();
        await openTab(binding.tab);
        await applyBinding(binding, path, value);
        return {};
      }),
  };
}

async function tryTo<Value extends object>(
  action: () => Promise<Value>,
): Promise<EditorResult<Value>> {
  try {
    const value = await action();
    // A step can leave every field as asked and the report unsaved: the
    // editor says so in a dialog, a moment after the change.
    const said = closeUnexpectedDialog();
    if (said != null) {
      return { ok: false, message: `The editor reported: ${said}` };
    }
    return { ok: true, ...value };
  } catch (error) {
    const said = closeUnexpectedDialog();
    await dismissOverlays();
    const message = error instanceof Error ? error.message : String(error);
    return {
      ok: false,
      message:
        said == null ? message : `${message} (the editor reported: ${said})`,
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

// Opens the settings of the page shown, which take the panel's place.
async function showPageSettings(): Promise<void> {
  if (cellNow(pageSettingsCell) != null) {
    return;
  }
  const menu = elements(document, "menu-bar button")
    .filter(isVisible)
    .find((button) => textOf(button) === pagesMenu.menu);
  if (menu == null) {
    throw new Error(`The menu bar has no ${pagesMenu.menu} menu`);
  }
  menu.click();
  const item = await waitFor("the menu of pages", () => {
    return elements(document, ".mat-mdc-menu-panel [role=menuitem]").filter(
      isVisible,
    )[pagesMenu.pageSettings];
  });
  item.click();
  await waitFor("the page's settings", () => fieldCount() > 0);
}

async function applyBinding(
  { cell, control, addWith }: Binding<OptionValue>,
  path: OptionPath,
  value: OptionValue,
): Promise<void> {
  if (addWith != null) {
    await addItemsUntil(addWith, cell);
  }
  // The editor redraws a field after it changes, so the value is read from
  // the field as it is now, not from the element that was clicked.
  const settled = () => {
    const current = cellNow(cell);
    return current != null && reads(control, current, value);
  };
  for (let attempt = 1; ; attempt++) {
    try {
      if (!settled()) {
        await showItemOf(cell);
        await control.set(await findCell(cell), value);
      }
      await waitFor(
        `${path.join(".")} to read ${value}`,
        settled,
        attempt === 1 ? firstSettleWait : settleWait,
      );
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

// Adds items (reference lines) until the chart has the one a field belongs
// to. The items are numbered in the order they are added.
async function addItemsUntil(addWith: string, cell: string): Promise<void> {
  for (let added = 0; cellNow(cell) == null; added++) {
    if (added === maxAddedItems) {
      throw new Error(`Adding items with ${addWith} never brought up ${cell}`);
    }
    const before = fieldCount();
    const button = (await findCell(addWith)).querySelector<HTMLElement>(
      "button",
    );
    if (button == null) {
      throw new Error(`The ${addWith} field has no button`);
    }
    button.click();
    await waitFor("the new item's fields", () => fieldCount() > before);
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
const maxAddedItems = 10;
const settleWait = 3000;

// A value that took shows within a few frames, so a click that was lost is
// made again soon, and only the clicks after it are given the full wait.
const firstSettleWait = 700;

const drawWait = 1500;

// The families whose charts the editor checks on its server at every change,
// and saves slowly enough for the next change to overtake the save.
const slowToSave: ChartFamily[] = ["pivot_table"];

// The request that saves a page, and how long the editor takes to say it was
// refused.
const saveRequest = "updatePage";
const claimRequest = "claimDatasourceForReport";
const fieldSavesLimit = 180000;
// The dialog comes a moment after the request it tells of.
const dialogWait = 1500;

// Shuts the dialog the editor puts up when a request of its own was refused.
function closeSystemError(): void {
  const dialog = elements(document, "md-dialog, mat-dialog-container")
    .filter(isVisible)
    .find((candidate) => textOf(candidate).includes(systemErrorTitle));
  if (dialog != null) {
    elements(dialog, "button").at(-1)?.click();
  }
}
const pivotRowsCell = "pivotTableRowDimensions";
const refusalWait = 15000;
