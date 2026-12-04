import type { ValueColor } from "@/domain/plan";
import { valueColorsMenu } from "./catalog/report";
import { colorControl, colorOf } from "./controls";
import { elements, isVisible, textOf, typeInto } from "./dom";
import { waitFor } from "./wait";

// Gives each of these values its color in the report's list of the colors of
// dimension values, and leaves the list's other values as they are.
export async function setValueColorList(colors: ValueColor[]): Promise<void> {
  const manager = await openManager();
  try {
    for (const { value, color } of colors) {
      if (colorIn(manager, value) === color) {
        continue;
      }
      // A value's color is changed by listing the value anew.
      const listed = rowOf(manager, value);
      if (listed != null) {
        required(listed, "mat-icon.icon-delete").click();
        await waitFor(`${value} to leave the list`, () => {
          return rowOf(manager, value) == null;
        });
      }
      await addValue(manager, value, color);
      await waitFor(`${value} to be listed in ${color}`, () => {
        return colorIn(manager, value) === color;
      });
    }
  } finally {
    await closeManager(manager);
  }
}

// The list ignores its button while it is still coming up, which it is when
// every color was already as asked: the button is pressed until the list goes.
async function closeManager(manager: HTMLElement): Promise<void> {
  const gone = () => document.querySelector(managerSelector) == null;
  for (let attempt = 1; !gone(); attempt++) {
    // The editor keeps the lists it has shown before in the document, each
    // with a button of this kind: the one to press is this list's own.
    elements(manager.closest(".shade") ?? document.body, "button.cancel")
      .find(isVisible)
      ?.click();
    try {
      await waitFor("the list of colors to close", gone, closeWait);
    } catch (error) {
      if (attempt === closeAttempts) {
        throw error;
      }
    }
  }
}

async function openManager(): Promise<HTMLElement> {
  const menu = elements(document, "menu-bar button")
    .filter(isVisible)
    .find((button) => textOf(button) === valueColorsMenu.menu);
  if (menu == null) {
    throw new Error(`The menu bar has no ${valueColorsMenu.menu} menu`);
  }
  menu.click();
  const item = await waitFor(`the ${valueColorsMenu.item} menu item`, () =>
    elements(document, ".mat-mdc-menu-panel [role=menuitem]")
      .filter(isVisible)
      .find((candidate) => textOf(candidate) === valueColorsMenu.item),
  );
  item.click();
  return waitFor("the list of colors", () =>
    document.querySelector<HTMLElement>(managerSelector),
  );
}

async function addValue(
  manager: HTMLElement,
  value: string,
  color: string,
): Promise<void> {
  required(manager, "button.add-value-button").click();
  const dialog = await waitFor("the dialog that adds a value", () =>
    document.querySelector<HTMLElement>(dialogSelector),
  );
  const control = colorControl();
  const button = () => required(dialog, "ng2-color-picker-button");
  await control.set(button(), color);
  await waitFor(`the color to read ${color}`, () => {
    return control.read(button()) === color;
  });
  const input = required(dialog, "input.add-a-value-dialog-input");
  typeInto(input as HTMLInputElement, value);
  // The dialog checks the value when a key comes up, not when the text
  // changes.
  input.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true }));
  const create = await waitFor("the value to be taken", () => {
    const candidate = dialog.querySelector<HTMLButtonElement>(
      "button.add-a-value-dialog-create-button",
    );
    return candidate == null || candidate.disabled ? null : candidate;
  });
  create.click();
  await waitFor("the dialog that adds a value to close", () => {
    return document.querySelector(dialogSelector) == null;
  });
}

function colorIn(manager: HTMLElement, value: string): string | undefined {
  const preview = rowOf(manager, value)?.querySelector<HTMLElement>(
    ".color-preview",
  );
  return preview == null ? undefined : colorOf(preview.style.backgroundColor);
}

function rowOf(manager: HTMLElement, value: string): HTMLElement | undefined {
  return elements(manager, ".ng2-manage-color-mapping-rows").find((row) => {
    const text = row.querySelector(".column.text");
    return text != null && textOf(text) === value;
  });
}

function required(root: Element, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (element == null) {
    throw new Error(`The editor has no ${selector} here`);
  }
  return element;
}

const managerSelector = "ng2-manage-color-mapping";
const dialogSelector = ".add-a-value-dialog";

const closeWait = 1500;
const closeAttempts = 6;
