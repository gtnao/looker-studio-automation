import { arrangeMenu } from "./catalog/report";
import { elements, isVisible, pressEscape, textOf } from "./dom";
import { sleep, waitFor } from "./wait";

// Puts the selected component on every page of the report.
export async function makeReportLevel(): Promise<void> {
  const before = await openArrangeMenu();
  if (isOff(before[arrangeMenu.toReportLevel])) {
    // The item is off for a component that is on every page already.
    pressEscape();
    if (isOff(before[arrangeMenu.toPageLevel])) {
      throw new Error("The component can be put on no other page");
    }
    return;
  }
  before[arrangeMenu.toReportLevel]?.click();
  await waitFor("the menu to shut", () => items().length === 0);
  const after = await openArrangeMenu();
  const done = isOff(after[arrangeMenu.toReportLevel]);
  pressEscape();
  await waitFor("the menu to shut", () => items().length === 0);
  if (!done) {
    throw new Error("The component is still on one page only");
  }
}

// Makes one group of the components selected.
export async function groupSelected(): Promise<void> {
  // The menu takes a moment to follow what has just been selected.
  let before = await openArrangeMenu();
  for (let attempt = 1; isOff(before[arrangeMenu.group]); attempt++) {
    pressEscape();
    await waitFor("the menu to shut", () => items().length === 0);
    if (attempt === attempts) {
      throw new Error("The editor does not offer to group what is selected");
    }
    await sleep(menuWait);
    before = await openArrangeMenu();
  }
  before[arrangeMenu.group]?.click();
  await waitFor("the menu to shut", () => items().length === 0);
  const after = await openArrangeMenu();
  const done = !isOff(after[arrangeMenu.ungroup]);
  pressEscape();
  await waitFor("the menu to shut", () => items().length === 0);
  if (!done) {
    throw new Error("The components were not grouped");
  }
}

async function openArrangeMenu(): Promise<HTMLElement[]> {
  const menu = elements(document, "menu-bar button")
    .filter(isVisible)
    .find((button) => textOf(button) === arrangeMenu.menu);
  if (menu == null) {
    throw new Error(`The menu bar has no ${arrangeMenu.menu} menu`);
  }
  menu.click();
  return waitFor("the arrange menu", () => {
    const shown = items();
    return shown.length > arrangeMenu.ungroup ? shown : null;
  });
}

function items(): HTMLElement[] {
  return elements(document, ".mat-mdc-menu-panel [role=menuitem]").filter(
    isVisible,
  );
}

function isOff(item: HTMLElement | undefined): boolean {
  return (
    item == null ||
    item.getAttribute("aria-disabled") === "true" ||
    (item as HTMLButtonElement).disabled === true
  );
}

const attempts = 4;
const menuWait = 500;
