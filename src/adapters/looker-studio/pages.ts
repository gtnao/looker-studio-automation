import { pagesMenu } from "./catalog/report";
import { elements, isVisible, pressEscape, textOf, typeInto } from "./dom";
import { waitFor } from "./wait";

// Adds a page after the report's last. The editor turns to the new page.
export async function addPage(): Promise<void> {
  const before = location.pathname;
  await choosePagesMenuItem(pagesMenu.newPage);
  // Each page has its own address.
  await waitFor("the new page", () => location.pathname !== before);
}

// Adds a page after the report's last and names it, for a report that has
// pages already. A report that has a page of the name is left as it is: the
// page was added before.
export async function addNamedPage(name: string): Promise<void> {
  if (pages().length === 0) {
    // The names can only be read from the list. A report of one page has no
    // list to open, and its one page then goes unread.
    await openPageList().catch(() => undefined);
  }
  if (pages().some((page) => nameOf(page) === name)) {
    throw new Error(`The report already has a page named ${name}`);
  }
  // The editor adds a page after the one it shows, so it is turned to the
  // report's last first.
  const last = pages().at(-1);
  if (last != null && !last.classList.contains(shownPageClass)) {
    const before = location.pathname;
    required(last, ".row-container").click();
    await waitFor("the report's last page", () => location.pathname !== before);
  }
  await addPage();
  if (pages().length === 0) {
    await openPageList();
  }
  // The editor turns to the page it adds: the new page is the one the list
  // marks as shown.
  const added = await waitFor("the new page in the list of pages", () => {
    const position = pages().findIndex((page) =>
      page.classList.contains(shownPageClass),
    );
    return pages().length > 1 && position >= 0 ? position + 1 : null;
  });
  await namePage(added, name);
}

// Names a page, counted from 1, in the report's list of pages. The editor
// shows the list only for a report of more than one page.
export async function namePage(position: number, name: string): Promise<void> {
  if (pages().length === 0 && !(await listOffered())) {
    await nameOnlyPage(position, name);
    return;
  }
  if (pages().length === 0) {
    await openPageList();
  }
  const page = () => pages()[position - 1];
  const listed = page();
  if (listed == null) {
    throw new Error(`The report has no page ${position}`);
  }
  if (nameOf(listed) === name) {
    return;
  }
  // The list can drop a name typed while it is still redrawing after the
  // page before this one was named, so the name is given again until it
  // holds.
  for (let attempt = 1; ; attempt++) {
    try {
      await rename(page, position, name);
      return;
    } catch (error) {
      if (attempt === attempts) {
        throw error;
      }
    }
  }
}

async function rename(
  page: () => HTMLElement | undefined,
  position: number,
  name: string,
): Promise<void> {
  const listed = page();
  if (listed == null) {
    throw new Error(`The report has no page ${position}`);
  }
  if (nameOf(listed) === name) {
    return;
  }
  required(listed, "nav-item-action-menu button").click();
  const item = await waitFor("the page's menu", () =>
    elements(document, renameItemSelector).find(isVisible),
  );
  item.click();
  const input = await waitFor("the page's name to open", () =>
    page()?.querySelector<HTMLInputElement>("input.name-input"),
  );
  typeInto(input, name);
  // The list takes the name when Enter comes up or the keyboard leaves.
  for (const type of ["keydown", "keyup"]) {
    input.dispatchEvent(
      new KeyboardEvent(type, {
        key: "Enter",
        code: "Enter",
        keyCode: 13,
        which: 13,
        bubbles: true,
      }),
    );
  }
  input.dispatchEvent(new Event("change", { bubbles: true }));
  input.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
  input.dispatchEvent(new FocusEvent("blur"));
  await waitFor(`page ${position} to be named ${name}`, () => {
    const now = page();
    return now != null && nameOf(now) === name;
  });
}

// A report of one page has no list, and a page is named nowhere else: a
// second page is added for as long as the naming takes.
async function nameOnlyPage(position: number, name: string): Promise<void> {
  if (position !== 1) {
    throw new Error(`The report has no page ${position}`);
  }
  await addPage();
  if (pages().length === 0) {
    await openPageList();
  }
  // The editor turns to the page it adds, which the list marks as shown:
  // the page to name is the other one.
  const spareAt = await waitFor("the list of both pages", () => {
    const shown = pages().findIndex((page) =>
      page.classList.contains(shownPageClass),
    );
    return pages().length === 2 && shown >= 0 ? shown + 1 : null;
  });
  await namePage(spareAt === 1 ? 2 : 1, name);
  const spare = pages()[spareAt - 1];
  if (spare == null || nameOf(spare) === name) {
    throw new Error("The page added for the naming is not where it was");
  }
  // The menu the other page was named from is still closing, and its items
  // would be taken for this page's.
  await waitFor("the menu of the page just named to shut", () => {
    return !elements(document, ".mat-mdc-menu-panel").some(isVisible);
  });
  required(spare, "nav-item-action-menu button").click();
  const remove = await waitFor("the page's menu", () =>
    elements(document, removeItemSelector).find(isVisible),
  );
  remove.click();
  // The editor shuts the list once the report is back to one page.
  await waitFor("the page added for the naming to be removed", () => {
    return pages().length < 2;
  });
}

// Whether the menu of pages offers the list: it is off for a report of one
// page.
async function listOffered(): Promise<boolean> {
  const item = await openPagesMenu(pagesMenu.pageList);
  const offered = (item as HTMLButtonElement).disabled !== true;
  pressEscape();
  await waitFor("the menu of pages to shut", () => {
    return (
      elements(document, ".mat-mdc-menu-panel [role=menuitem]").filter(
        isVisible,
      ).length === 0
    );
  });
  return offered;
}

async function openPageList(): Promise<void> {
  await choosePagesMenuItem(pagesMenu.pageList);
  await waitFor(
    "the list of pages, which the editor shows only for a report of more than one page",
    () => pages().length > 0,
  );
}

async function choosePagesMenuItem(position: number): Promise<void> {
  (await openPagesMenu(position)).click();
}

// Opens the menu of pages and answers with one of its items.
async function openPagesMenu(position: number): Promise<HTMLElement> {
  const menu = elements(document, "menu-bar button")
    .filter(isVisible)
    .find((button) => textOf(button) === pagesMenu.menu);
  if (menu == null) {
    throw new Error(`The menu bar has no ${pagesMenu.menu} menu`);
  }
  menu.click();
  return waitFor("the menu of pages", () => {
    return elements(document, ".mat-mdc-menu-panel [role=menuitem]").filter(
      isVisible,
    )[position];
  });
}

function pages(): HTMLElement[] {
  return elements(document, ".nav-item-chip.page-chip").filter(isVisible);
}

function nameOf(page: HTMLElement): string {
  const name = page.querySelector(".chip-text");
  return name == null ? "" : textOf(name);
}

function required(root: HTMLElement, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (element == null) {
    throw new Error(`The editor has no ${selector} here`);
  }
  return element;
}

const renameItemSelector =
  '.mat-mdc-menu-panel [role^=menuitem] mat-icon[data-mat-icon-name="drive_file_rename_outline"]';

const removeItemSelector =
  '.mat-mdc-menu-panel [role^=menuitem] mat-icon[data-mat-icon-name="delete"]';

const attempts = 3;

const shownPageClass = "active-page";

// Gives the report its name, in the label at the top of the editor. The
// label takes what is typed into it the way a person types it, and keeps it
// once Enter is pressed.
export async function nameReport(name: string): Promise<void> {
  const label = await waitFor("the report's name", () =>
    elements(document, reportNameSelector).find(isVisible),
  );
  if (textOf(label) === name) {
    return;
  }
  label.focus();
  document.execCommand("selectAll");
  document.execCommand("insertText", false, name);
  label.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", keyCode: 13, bubbles: true }),
  );
  label.blur();
  await waitFor(`the report to be named ${name}`, () => {
    const now = elements(document, reportNameSelector).find(isVisible);
    return now != null && textOf(now) === name;
  });
}

const reportNameSelector = "ng2-editable-label [contenteditable]";
