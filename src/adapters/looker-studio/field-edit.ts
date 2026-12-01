import type { FieldEdit } from "@/domain/field-edit";
import { fieldEditDropdowns, metricDropdownCount } from "./catalog/field-edit";
import { elements, isVisible, pressEscape, textOf, typeInto } from "./dom";
import { cellNow } from "./panel";
import { waitFor } from "./wait";

// Changes a field as the selected chart uses it. The setup tab must be open.
// `cells` are the chart's lists of fields: the field is changed in the first
// of them that holds it.
export async function editField(
  cells: string[],
  edit: FieldEdit,
): Promise<void> {
  const position = await waitFor(`field ${edit.field} in the chart`, () =>
    locate(cells, edit.field),
  );
  required(chipAt(position), ".left-half").click();
  const editor = await waitFor("the field's editor", () =>
    document.querySelector<HTMLElement>(editorSelector),
  );
  try {
    for (const key of Object.keys(fieldEditDropdowns) as Array<
      keyof typeof fieldEditDropdowns
    >) {
      const wanted = edit[key];
      if (wanted != null) {
        const { dropdown, values } = fieldEditDropdowns[key];
        await choose(editor, dropdown, values.indexOf(wanted), key);
      }
    }
    if (edit.name != null) {
      typeInto(required(editor, "input") as HTMLInputElement, edit.name);
    }
  } finally {
    pressEscape();
    await waitFor("the field's editor to close", () => {
      return document.querySelector(editorSelector) == null;
    });
  }
  const name = edit.name;
  if (name != null) {
    // The list is redrawn under the new name, and is gone for a moment.
    await waitFor(`the field to be shown as ${name}`, () => {
      const chip = chips(position.cell)[position.index];
      return chip != null && nameOf(chip) === name;
    });
  }
}

async function choose(
  editor: HTMLElement,
  dropdown: number,
  item: number,
  what: string,
): Promise<void> {
  const buttons = () => elements(editor, "button.dropdown-button");
  if (buttons().length < metricDropdownCount) {
    throw new Error(`The field is not used as a metric, and has no ${what}`);
  }
  const button = () => buttons()[dropdown] ?? editor;
  // A menu that is closing stays on screen for a moment, and would be taken
  // for this dropdown's.
  await waitFor("the last menu to close", () => openMenus().length === 0);
  button().click();
  const chosen = await waitFor(`the choices of ${what}`, () => {
    return openMenus()[0]?.[item];
  });
  // The dropdown shows the chosen item by the label it has in the menu.
  const label = textOf(chosen);
  chosen.click();
  await waitFor(`the ${what} to read ${label}`, () => {
    return textOf(button()).includes(label);
  });
}

// The menus now open, each as its items.
function openMenus(): HTMLElement[][] {
  return elements(document, ".mat-mdc-menu-panel")
    .filter(isVisible)
    .map((menu) => elements(menu, "[role^=menuitem]"));
}

type Position = { cell: string; index: number };

function locate(cells: string[], field: string): Position | undefined {
  for (const cell of cells) {
    const index = chips(cell).findIndex((chip) => nameOf(chip) === field);
    if (index !== -1) {
      return { cell, index };
    }
  }
  return undefined;
}

function chipAt({ cell, index }: Position): HTMLElement {
  const chip = chips(cell)[index];
  if (chip == null) {
    throw new Error(`The ${cell} list lost a field`);
  }
  return chip;
}

function chips(cell: string): HTMLElement[] {
  const list = cellNow(cell);
  return list == null ? [] : elements(list, ".common-chip");
}

function nameOf(chip: HTMLElement): string {
  const name = chip.querySelector(".display-name");
  return name == null ? "" : textOf(name);
}

function required(root: HTMLElement, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (element == null) {
    throw new Error(`The editor has no ${selector} here`);
  }
  return element;
}

const editorSelector = "ng2-concept-menu";
