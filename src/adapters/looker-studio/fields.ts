import type { Formula } from "@/domain/calculated-field";
import { unnamedFieldLabel } from "./catalog/edit-menu";
import { elements, pressEscape, textOf, typeInto } from "./dom";
import { chooseDataType } from "./field-edit";
import { cellNow, findCell } from "./panel";
import { sleep, waitFor } from "./wait";

// Makes a field list of the selected chart hold exactly these fields, in this
// order. The setup tab must be open.
export async function setFieldList(
  cellKey: string,
  fields: string[],
  formulas: Record<string, Formula> = {},
  // With chosenAgain, a field the list shows is not taken to be in its place
  // until this call has put it there.
  { chosenAgain = false }: { chosenAgain?: boolean } = {},
): Promise<void> {
  // The editor can change the list under a field just added (it puts the
  // levels of a date ahead of a second date), so the list is brought to the
  // fields again until it holds them.
  // The calculated fields this call has put in the list. A column of the
  // data source may carry the name of one, and the list shows the two alike.
  const made = new Set<string>();
  for (let pass = 1; ; pass++) {
    await arrange(cellKey, fields, formulas, made, chosenAgain);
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

async function arrange(
  cellKey: string,
  fields: string[],
  formulas: Record<string, Formula>,
  made: Set<string>,
  chosenAgain: boolean,
): Promise<void> {
  // A calculated field is in its place once this call has put it there: a
  // chip of its name may be the data source's column.
  const inPlace = (cell: HTMLElement, index: number, field: string) =>
    holds(cell, index, field) &&
    ((formulas[field] == null && !chosenAgain) || made.has(field));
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
    if (inPlace(await list(), index, field)) {
      continue;
    }
    const chip = chips(await list())[index];
    if (chip == null) {
      await addField(cellKey, field, formulas[field]);
    } else {
      await replaceField(chip, field, formulas[field]);
    }
    made.add(field);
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
export async function addField(
  cellKey: string,
  field: string,
  formula?: Formula,
): Promise<void> {
  const add = await waitFor(
    `a place for another field in ${cellKey}`,
    () => cellNow(cellKey)?.querySelector<HTMLElement>("button.add-chip"),
    addButtonWait,
  );
  await pickField(add, field, formula);
}

async function replaceField(
  chip: HTMLElement,
  field: string,
  formula?: Formula,
): Promise<void> {
  const name = chip.querySelector<HTMLElement>(".right-half");
  if (name == null) {
    throw new Error("The field cannot be replaced");
  }
  await pickField(name, field, formula);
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
  formula?: Formula,
  opening = 1,
): Promise<void> {
  const picker = await openPicker(opener);
  // The picker draws only the fields scrolled into view, so the field is
  // searched for.
  const search = picker.querySelector<HTMLInputElement>("input");
  if (search == null) {
    throw new Error("The field picker has no search box");
  }
  typeInto(search, field);
  const listed = () =>
    chips(picker).find((candidate) => fieldName(candidate) === field);
  if (formula != null) {
    // A calculated field is listed, among the chart's own fields, once the
    // chart has it, and made when it is not. A column of the data source
    // that carries its name is listed too, further down, and is not it.
    const own = () =>
      chips(picker).find(
        (candidate) =>
          fieldName(candidate) === field && isChartField(picker, candidate),
      );
    // The list is narrowed to the search a moment after it is typed: once
    // every field listed carries the name, a field that is not among them
    // is not going to be.
    const narrowed = () =>
      chips(picker).every((candidate) => fieldName(candidate).includes(field));
    const found = await waitFor(
      `field ${field}`,
      () => own() ?? (narrowed() ? "none" : null),
      listWait,
    ).catch(() => "none" as const);
    const row = found === "none" ? null : found;
    if (row == null) {
      await writeCalculatedField(picker, field, formula);
      return;
    }
    row.click();
    await waitFor("the field picker to close", () => {
      return document.querySelector("ng2-selector-dialog") == null;
    });
    return;
  }
  // The picker now and then searches before it has its fields, and then
  // goes on saying there is none of the name: the search is typed again.
  for (let again = 0; again < searchAttempts && listed() == null; again++) {
    await waitFor(`field ${field} in the picker`, listed, searchWait).catch(
      () => {
        typeInto(search, "");
        typeInto(search, field);
      },
    );
  }
  const row = await waitFor(`field ${field} in the picker`, listed).catch(
    async (error) => {
      // What the picker offers instead says why: another data source's
      // fields, or a name spelled differently.
      typeInto(search, "");
      await sleep(listWait);
      const offered = chips(picker).map(fieldName).join(", ");
      // A picker that lists nothing at all was opened before the chart had
      // its fields: shut and opened again, it has them.
      if (offered === "" && opening < pickerOpenings && opener.isConnected) {
        pressEscape();
        await waitFor("the field picker to close", () => {
          return document.querySelector("ng2-selector-dialog") == null;
        });
        await sleep(listWait);
        return "again" as const;
      }
      throw new Error(`${(error as Error).message} (it lists: ${offered})`);
    },
  );
  if (row === "again") {
    await pickField(opener, field, formula, opening + 1);
    return;
  }
  row.click();
  await waitFor("the field picker to close", () => {
    return document.querySelector("ng2-selector-dialog") == null;
  });
}

// Makes a field of a formula from the picker, which then puts it in the list
// the picker was opened from.
async function writeCalculatedField(
  picker: HTMLElement,
  name: string,
  formula: Formula,
): Promise<void> {
  const add = picker.querySelector<HTMLElement>(calculatedFieldButton);
  if (add == null) {
    throw new Error("The picker does not offer a calculated field");
  }
  add.click();
  const editor = await waitFor("the calculated field's editor", () =>
    document.querySelector<HTMLElement>(formulaEditorSelector),
  );
  const input = editor.querySelector<HTMLInputElement>("input");
  // The formula is written through the code editor the page mounts, which
  // does not take typing as an input does.
  const code = (
    editor.querySelector(".CodeMirror") as
      | (HTMLElement & { CodeMirror?: { setValue(text: string): void } })
      | null
  )?.CodeMirror;
  const apply = editor.querySelector<HTMLElement>(applyFormulaSelector);
  if (input == null || code == null || apply == null) {
    throw new Error("The calculated field's editor is not as expected");
  }
  typeInto(input, name);
  code.setValue(formula.formula);
  if (formula.dataType != null) {
    await chooseDataType(editor, formula.dataType);
  }
  // The button is off until the editor has read the formula.
  await waitFor("the formula to be taken", () => {
    return !(apply as HTMLButtonElement).disabled;
  });
  // A sort shows a field made for it without its name, so there the field
  // is known by there being one more unnamed than before. The lists are
  // drawn again as the field is made, so the unnamed are counted, not told
  // apart.
  const unnamed = () =>
    elements(document, listedNameSelector).filter(
      (listed) => textOf(listed) === unnamedFieldLabel,
    ).length;
  const before = unnamed();
  apply.click();
  // The field joins the list once the editor has checked the formula. Its
  // own editor stays open over the list, and shut before then it takes the
  // field with it.
  await waitFor(
    `field ${name} to be made`,
    () =>
      elements(document, listedNameSelector).some(
        (listed) => textOf(listed) === name,
      ) || unnamed() > before,
  );
  // A field made for a sort is shown before the chart has taken it, and the
  // editor shut at once takes it back out of the sort.
  if (unnamed() > before) {
    await sleep(sortFieldWait);
  }
  pressEscape();
  await waitFor("the calculated field's editor to close", () => {
    return document.querySelector(formulaEditorSelector) == null;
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

// Whether a row of the picker is under the heading of the chart's own
// fields. The picker's rows and headings follow each other in one list.
function isChartField(picker: HTMLElement, row: HTMLElement): boolean {
  const entries = elements(picker, `${groupLabelSelector}, .common-chip`);
  const heading = entries
    .slice(0, entries.indexOf(row))
    .filter((entry) => entry.matches(groupLabelSelector))
    .at(-1);
  return heading != null && textOf(heading) === chartFieldsGroup;
}

function chips(root: HTMLElement): HTMLElement[] {
  return elements(root, ".common-chip");
}

function fieldName(chip: HTMLElement): string {
  const name = chip.querySelector(".display-name");
  return name == null ? "" : textOf(name);
}

// How long the chart takes to sort by a field just made for its sort.
const sortFieldWait = 2000;
// How many times a picker that lists nothing is opened.
const pickerOpenings = 3;
const calculatedFieldButton = "button.action-button";
const groupLabelSelector = ".group-label";
// The heading the picker lists a chart's own fields under.
const chartFieldsGroup = "グラフ上のフィールド";
const formulaEditorSelector = "ng2-concept-menu .with-formula";
// The editor has a second button, out of sight, for a field it already has.
const applyFormulaSelector = ".apply-button-container button";
const listWait = 1500;
const listedNameSelector = "article.property-panel .common-chip .display-name";
const pickerAttempts = 3;
const pickerWait = 2500;
const addButtonWait = 4000;
const passes = 3;

// How long a search is given before it is typed again, and how many times.
const searchWait = 1500;
const searchAttempts = 3;
