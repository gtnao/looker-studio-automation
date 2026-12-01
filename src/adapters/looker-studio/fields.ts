import { elements, textOf, typeInto } from "./dom";
import { cellNow, findCell } from "./panel";
import { waitFor } from "./wait";

// Makes a field list of the selected chart hold exactly these fields, in this
// order. The setup tab must be open.
export async function setFieldList(
  cellKey: string,
  fields: string[],
): Promise<void> {
  // The editor can change the list under a field just added (it puts the
  // levels of a date ahead of a second date), so the list is brought to the
  // fields again until it holds them.
  for (let pass = 1; ; pass++) {
    await arrange(cellKey, fields);
    const cell = await findCell(cellKey);
    const arranged =
      chips(cell).length === fields.length &&
      fields.every((field, index) => holds(cell, index, field));
    if (arranged) {
      return;
    }
    if (pass === passes) {
      throw new Error(
        `The ${cellKey} list holds ${chips(cell).map(fieldName).join(", ")}`,
      );
    }
  }
}

async function arrange(cellKey: string, fields: string[]): Promise<void> {
  // The editor redraws the list when the chart's data source or one of its
  // options has just changed, so the list is looked up again at every turn,
  // not held on to.
  const list = () => findCell(cellKey);
  for (const [index, field] of fields.entries()) {
    // A field in the way of this one is dropped while the list has others:
    // the field asked for may be among them further on. A list's only field
    // is swapped, since a list may not be left empty.
    while (
      !holds(await list(), index, field) &&
      chips(await list()).length > Math.max(index + 1, 1) &&
      // A list of a fixed number of fields has none to drop: its fields are
      // swapped.
      canRemove(await list(), index)
    ) {
      await removeField(await list(), index);
    }
    if (holds(await list(), index, field)) {
      continue;
    }
    const chip = chips(await list())[index];
    if (chip == null) {
      await addField(cellKey, field);
    } else {
      await replaceField(chip, field);
    }
    await waitFor(`${field} to be in the ${cellKey} list`, () => {
      const cell = cellNow(cellKey);
      return (
        cell != null &&
        chips(cell).some((_chip, position) => holds(cell, position, field))
      );
    });
  }
  // A new chart comes with fields of its own, which may be more than asked for.
  while (chips(await list()).length > fields.length) {
    await removeLastField(await list());
  }
}

// Adds a field at the end of a list. A list that is full has no button to add
// one with, and a list that is being redrawn has none yet, so the button is
// waited for.
export async function addField(cellKey: string, field: string): Promise<void> {
  const add = await waitFor(
    `a place for another field in ${cellKey}`,
    () => cellNow(cellKey)?.querySelector<HTMLElement>("button.add-chip"),
    addButtonWait,
  );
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
  await removeField(cell, chips(cell).length - 1);
}

function canRemove(cell: HTMLElement, index: number): boolean {
  return chips(cell)[index]?.querySelector(".remove-chip-button") != null;
}

async function removeField(cell: HTMLElement, index: number): Promise<void> {
  const count = chips(cell).length;
  const remove = chips(cell)[index]?.querySelector<HTMLElement>(
    ".remove-chip-button",
  );
  if (remove == null) {
    throw new Error("The field cannot be removed");
  }
  remove.click();
  await waitFor("the field to be removed", () => {
    return chips(cell).length === count - 1;
  });
}

// Opens a field picker with `opener` and picks the field in it.
export async function pickField(
  opener: HTMLElement,
  field: string,
): Promise<void> {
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
const addButtonWait = 4000;
const passes = 3;
