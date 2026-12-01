import { elements, isVisible, textOf, typeInto } from "./dom";
import { findCell } from "./panel";
import { sleep, waitFor } from "./wait";

// Points the selected chart at a data source. The setup tab must be open.
export async function chooseDataSource(name: string): Promise<void> {
  const cell = await findCell(dataSourceCell);
  if (currentName(cell) === name) {
    return;
  }
  await pickInSelector(cell, name);
  await confirmAddingToReport();
  // The name changes at once, and the chart's fields a moment later, when the
  // editor has loaded the data source: until then the field shows a spinner,
  // and the field picker still lists the old data source's fields.
  await waitFor(`the data source to become ${name}`, () => {
    return currentName(cell) === name && !isLoading(cell);
  });
}

async function pickInSelector(cell: HTMLElement, name: string): Promise<void> {
  const trigger = cell.querySelector<HTMLElement>(".right-side");
  if (trigger == null) {
    throw new Error("The data source field has no selector");
  }
  trigger.click();
  const selector = await waitFor("the data source selector", () =>
    document.querySelector<HTMLElement>("datasource-selector-dialog"),
  );
  // The list is drawn only as far as it is scrolled, so the name is searched
  // for instead of looked up in what happens to be drawn.
  const search = selector.querySelector<HTMLInputElement>("input");
  if (search == null) {
    throw new Error("The data source selector has no search box");
  }
  typeInto(search, name);
  const option = await waitFor(`data source ${name} in the selector`, () =>
    elements(selector, ".datasource-option").find(
      (candidate) => textOf(candidate) === name,
    ),
  );
  option.click();
}

// A data source the report does not hold yet is added to it first, and the
// editor asks before it does. Until that is answered the field already shows
// the new name while the chart still reads the old data source.
async function confirmAddingToReport(): Promise<void> {
  const deadline = Date.now() + confirmationWaitMilliseconds;
  while (Date.now() < deadline) {
    const confirm = elements(document, "md-dialog button")
      .filter(isVisible)
      .at(-1);
    if (confirm != null) {
      confirm.click();
      await waitFor("the confirmation to close", () => {
        return document.querySelector("md-dialog") == null;
      });
      return;
    }
    await sleep(100);
  }
}

function isLoading(cell: HTMLElement): boolean {
  return elements(cell, "mat-spinner").some(isVisible);
}

function currentName(cell: HTMLElement): string | null {
  const label = cell.querySelector(".datasource-name-label");
  return label == null ? null : textOf(label);
}

const dataSourceCell = "datasource";

// The editor shows the confirmation within a second when it shows it at all.
const confirmationWaitMilliseconds = 2500;
