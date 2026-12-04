import { pagesMenu } from "./catalog/report";
import { elements, isVisible, textOf, typeInto } from "./dom";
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

async function openPageList(): Promise<void> {
  await choosePagesMenuItem(pagesMenu.pageList);
  await waitFor(
    "the list of pages, which the editor shows only for a report of more than one page",
    () => pages().length > 0,
  );
}

async function choosePagesMenuItem(position: number): Promise<void> {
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
    )[position];
  });
  item.click();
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

const attempts = 3;

const shownPageClass = "active-page";
