import { elements, textOf, typeInto } from "./dom";
import { findCell } from "./panel";
import { waitFor } from "./wait";

// Makes a field list of the selected chart hold exactly these fields, in this
// order. The setup tab must be open.
export async function setFieldList(
  cellKey: string,
  fields: string[],
): Promise<void> {
  const cell = await findCell(cellKey);
  for (const [index, field] of fields.entries()) {
    if (holds(cell, index, field)) {
      continue;
    }
    const chip = chips(cell)[index];
    if (chip == null) {
      await addField(cell, field);
    } else {
      await replaceField(chip, field);
    }
    await waitFor(`${cellKey}[${index}] to become ${field}`, () => {
      return holds(cell, index, field);
    });
  }
  // A new chart comes with fields of its own, which may be more than asked for.
  while (chips(cell).length > fields.length) {
    await removeLastField(cell);
  }
}

export async function addField(
  cell: HTMLElement,
  field: string,
): Promise<void> {
  const add = cell.querySelector<HTMLElement>("button.add-chip");
  if (add == null) {
    throw new Error("The field list takes no more fields");
  }
  await pickField(add, field);
}

async function replaceField(chip: HTMLElement, field: string): Promise<void> {
  const name = chip.querySelector<HTMLElement>(".right-half");
  if (name == null) {
    throw new Error("The field cannot be replaced");
  }
  await pickField(name, field);
}

export async function removeLastField(cell: HTMLElement): Promise<void> {
  const count = chips(cell).length;
  const remove = chips(cell)
    .at(-1)
    ?.querySelector<HTMLElement>(".remove-chip-button");
  if (remove == null) {
    throw new Error("The field cannot be removed");
  }
  remove.click();
  await waitFor("the field to be removed", () => {
    return chips(cell).length === count - 1;
  });
}

async function pickField(opener: HTMLElement, field: string): Promise<void> {
  const picker = await openPicker(opener);
  // The picker draws only the fields scrolled into view, so the field is
  // searched for.
  const search = picker.querySelector<HTMLInputElement>("input");
  if (search == null) {
    throw new Error("The field picker has no search box");
  }
  typeInto(search, field);
  const row = await waitFor(`field ${field} in the picker`, () =>
    chips(picker).find((candidate) => fieldName(candidate) === field),
  );
  row.click();
  await waitFor("the field picker to close", () => {
    return document.querySelector("ng2-selector-dialog") == null;
  });
}

// A list that has only just appeared (an option was switched on) can take its
// first click without opening the picker, so the click is repeated.
async function openPicker(opener: HTMLElement): Promise<HTMLElement> {
  for (let attempt = 1; ; attempt++) {
    opener.click();
    try {
      return await waitFor(
        "the field picker",
        () => document.querySelector<HTMLElement>("ng2-selector-dialog"),
        pickerWait,
      );
    } catch (error) {
      if (attempt === pickerAttempts) {
        throw error;
      }
    }
  }
}

// Where a slot takes a field as another type than its own (a date and time
// as the date range's date), the editor shows the field's name followed by
// the type in full-width brackets.
function holds(cell: HTMLElement, index: number, field: string): boolean {
  const chip = chips(cell)[index];
  if (chip == null) {
    return false;
  }
  const name = fieldName(chip);
  return name === field || name.startsWith(`${field}（`);
}

function chips(root: HTMLElement): HTMLElement[] {
  return elements(root, ".common-chip");
}

function fieldName(chip: HTMLElement): string {
  const name = chip.querySelector(".display-name");
  return name == null ? "" : textOf(name);
}

const pickerAttempts = 3;
const pickerWait = 2500;
