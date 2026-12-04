import type { FieldEdit } from "@/domain/field-edit";
import { dateTypes, numericTypes } from "@/domain/field-edit-choice";
import {
  customFormat,
  dataTypeDropdown,
  dimensionTypeMenu,
  fieldEditDropdowns,
  metricDropdownCount,
} from "./catalog/field-edit";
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
    if (edit.dataType != null) {
      await chooseDataType(editor, edit.dataType);
    }
    for (const key of Object.keys(fieldEditDropdowns) as Array<
      keyof typeof fieldEditDropdowns
    >) {
      const wanted = edit[key];
      if (wanted != null) {
        const { dropdown, values } = fieldEditDropdowns[key];
        await choose(editor, dropdown, values.indexOf(wanted), key);
      }
    }
    if (edit.customFormat != null) {
      await writeCustomFormat(editor, edit.customFormat);
    }
    if (edit.name != null) {
      typeInto(required(editor, "input") as HTMLInputElement, edit.name);
    }
    await applyFormula(editor);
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

// A field worked out by a formula keeps what its editor was given only once
// the button under the formula is pressed: closed without it, the editor
// drops the name and the format, and says nothing. The button is off until
// something has changed.
async function applyFormula(editor: HTMLElement): Promise<void> {
  const apply = () =>
    elements(editor, formulaApplySelector).find(isVisible) as
      | HTMLButtonElement
      | undefined;
  const button = apply();
  if (button == null || button.disabled) {
    return;
  }
  button.click();
  await waitFor("the field's formula to be applied", () => {
    return apply()?.disabled !== false;
  });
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

// The type is chosen from a second menu, which the first one's item opens.
export async function chooseDataType(
  editor: HTMLElement,
  dataType: string,
): Promise<void> {
  const button = () =>
    elements(editor, "button.dropdown-button")[dataTypeDropdown.dropdown];
  const numeric = (numericTypes as readonly string[]).indexOf(dataType);
  const date = (dateTypes as readonly string[]).indexOf(dataType);
  await waitFor("the last menu to close", () => openMenus().length === 0);
  button()?.click();
  const kinds = await waitFor("the kinds of type", () => {
    const shown = openMenus()[0];
    return shown == null || shown.length === 0 ? null : shown;
  });
  if (date !== -1 && kinds.length !== dimensionTypeMenu.items) {
    pressEscape();
    throw new Error("The field is not used as a dimension, and is no date");
  }
  const group =
    date !== -1
      ? kinds[dimensionTypeMenu.date]
      : kinds[
          numeric === -1 ? dataTypeDropdown.currency : dataTypeDropdown.numeric
        ];
  group?.click();
  const chosen = await waitFor(`type ${dataType}`, () => {
    const items = openMenus()[1] ?? [];
    if (date !== -1) {
      return items[date];
    }
    return numeric === -1
      ? // A currency reads as its code, a dash and its name.
        items.find((item) => textOf(item).startsWith(`${dataType} - `))
      : items[numeric];
  });
  // The dropdown shows the chosen type by the label it has in the menu.
  const label = textOf(chosen);
  chosen.click();
  await waitFor(`the type to read ${label}`, () => {
    const shown = button();
    return shown != null && textOf(shown).includes(label);
  });
}

// Opens the dialog for a pattern, writes the pattern and applies it.
async function writeCustomFormat(
  editor: HTMLElement,
  pattern: string,
): Promise<void> {
  await waitFor("the last menu to close", () => openMenus().length === 0);
  elements(editor, "button.dropdown-button")[customFormat.dropdown]?.click();
  const item = await waitFor("the choices of format", () => {
    // The pattern is the last choice, after the ready-made formats, of which
    // a currency has fewer.
    return openMenus()[0]?.at(-1);
  });
  item.click();
  const dialog = await waitFor("the format dialog", () =>
    document.querySelector<HTMLElement>(customFormat.dialog),
  );
  typeInto(required(dialog, "input") as HTMLInputElement, pattern);
  required(dialog, customFormat.apply).click();
  await waitFor("the format dialog to close", () => {
    return document.querySelector(customFormat.dialog) == null;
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
// The editor of a plain field has no button of this kind.
const formulaApplySelector = "button.mat-primary";
