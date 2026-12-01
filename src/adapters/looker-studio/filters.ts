import type { FilterExpression } from "@/domain/filter";
import type { PlannedFilter } from "@/domain/plan";
import {
  alternativeLabel,
  conditionLabels,
  filterListCell,
  inclusionLabels,
} from "./catalog/filter";
import { elements, isVisible, pressEscape, textOf, typeInto } from "./dom";
import { pickField } from "./fields";
import { cellNow, findCell } from "./panel";
import { waitFor } from "./wait";

// Makes the selected chart use exactly these filters. The setup tab must be
// open.
export async function setFilterList(filters: PlannedFilter[]): Promise<void> {
  const wanted = filters.map((filter) => filter.name);
  for (;;) {
    const extra = chips(await findCell(filterListCell)).find(
      (chip) => !wanted.includes(nameOf(chip)),
    );
    if (extra == null) {
      break;
    }
    const name = nameOf(extra);
    required(extra, ".remove-chip-button").click();
    await waitFor(`filter ${name} to be removed`, () => !uses(name));
  }
  for (const filter of filters) {
    if (!uses(filter.name)) {
      await addFilter(filter);
      await waitFor(`the chart to use filter ${filter.name}`, () =>
        uses(filter.name),
      );
    }
  }
}

function uses(name: string): boolean {
  const cell = cellNow(filterListCell);
  return cell != null && chips(cell).some((chip) => nameOf(chip) === name);
}

// Picks the report's filter of this name, or makes it when the report has
// none.
async function addFilter(filter: PlannedFilter): Promise<void> {
  required(await findCell(filterListCell), "button.add-chip").click();
  const picker = await waitFor("the filter picker", () =>
    document.querySelector<HTMLElement>(pickerSelector),
  );
  const search = required(picker, "input") as HTMLInputElement;
  typeInto(search, filter.name);
  // The list narrows a moment after the search is typed: it is read once
  // every filter left in it matches the search.
  const found = await waitFor("the filters of that name", () => {
    const listed = chips(picker).map(nameOf);
    const narrowed = listed.every((name) =>
      name.toLowerCase().includes(filter.name.toLowerCase()),
    );
    return narrowed ? { listed } : null;
  });
  if (found.listed.includes(filter.name)) {
    chips(picker)
      .find((chip) => nameOf(chip) === filter.name)
      ?.click();
  } else {
    required(picker, "button.action-button").click();
    await createFilter(filter);
  }
  await waitFor("the filter picker to close", () => {
    return document.querySelector(pickerSelector) == null;
  });
}

async function createFilter(filter: PlannedFilter): Promise<void> {
  const editor = await waitFor("the filter editor", () =>
    document.querySelector<HTMLElement>(editorSelector),
  );
  try {
    typeInto(
      required(editor, "input.filter-name") as HTMLInputElement,
      filter.name,
    );
    // With suggestions on, a list of values is entered by picking from the
    // values the data has. With them off it is typed, whatever the data has.
    const suggestions = required(editor, "button[role=switch]");
    if (suggestions.ariaChecked === "true") {
      suggestions.click();
      await waitFor("the suggestions to go off", () => {
        return suggestions.ariaChecked === "false";
      });
    }
    for (const [rowIndex, row] of filter.rows.entries()) {
      for (const [index, expression] of row.entries()) {
        if (index > 0) {
          await addAlternative(editor, rowIndex, index);
        } else if (rowIndex > 0) {
          await addRow(editor, rowIndex);
        }
        // The editor draws an expression a moment after it makes room for it.
        await waitFor(`expression ${index + 1} of row ${rowIndex + 1}`, () =>
          expressionAt(editor, rowIndex, index),
        );
        await fillExpression(() => {
          const now = expressionAt(editor, rowIndex, index);
          if (now == null) {
            throw new Error(
              `The filter lost an expression while it was filled in`,
            );
          }
          return now;
        }, expression);
      }
    }
    required(editor, "button.save").click();
    await waitFor("the filter to be saved", () => {
      return document.querySelector(editorSelector) == null;
    });
  } catch (error) {
    await discard(editor);
    throw error;
  }
}

async function addRow(editor: HTMLElement, rowIndex: number): Promise<void> {
  required(editor, `${outerAdd} button.add-filter-expression-button`).click();
  await waitFor(`row ${rowIndex + 1} of the filter`, () => {
    return rows(editor).length === rowIndex + 1;
  });
}

// The button beside a row's last expression adds an alternative or a row,
// whichever its menu was last set to: a row of one expression starts out
// set to add a row.
async function addAlternative(
  editor: HTMLElement,
  rowIndex: number,
  index: number,
): Promise<void> {
  const add = () => {
    const row = rows(editor)[rowIndex];
    if (row == null) {
      throw new Error(`The filter has no row ${rowIndex + 1}`);
    }
    return required(row, "button.add-filter-expression-button");
  };
  if (textOf(add()) !== alternativeLabel) {
    const row = rows(editor)[rowIndex];
    required(row ?? editor, "button.filter-expression-selector-button").click();
    const item = await waitFor("the menu of what the button adds", () =>
      elements(document, ".mat-mdc-menu-panel [role=menuitem]")
        .filter(isVisible)
        .find((candidate) => textOf(candidate) === alternativeLabel),
    );
    item.click();
    await waitFor("the button to add an alternative", () => {
      return textOf(add()) === alternativeLabel;
    });
  }
  add().click();
  await waitFor(`alternative ${index + 1} of row ${rowIndex + 1}`, () => {
    const now = rows(editor)[rowIndex];
    return (
      now != null && elements(now, expressionSelector).length === index + 1
    );
  });
}

// The editor redraws an expression as it is filled in, so each part is looked
// up again in the expression as it is now.
async function fillExpression(
  expression: () => HTMLElement,
  wanted: FilterExpression,
): Promise<void> {
  await choose(
    () => required(expression(), "mat-select.negation-option-select"),
    wanted.exclude === true ? inclusionLabels.exclude : inclusionLabels.include,
  );
  await pickField(
    required(expression(), "button.select-field-dropdown-button"),
    wanted.field,
  );
  await waitFor(`the expression to be on ${wanted.field}`, () => {
    const name = expression().querySelector(".display-name");
    return name != null && textOf(name) === wanted.field;
  });
  await choose(
    () => required(expression(), "mat-select.condition-option-select"),
    conditionLabels[wanted.condition],
  );
  const values = valuesOf(wanted);
  const inputs = await waitFor(
    `${values.length} value(s) to fill in for ${wanted.condition}`,
    () => {
      const shown = valueInputs(expression());
      return shown.length === values.length ? { shown } : null;
    },
  );
  for (const [index, value] of values.entries()) {
    const input = inputs.shown[index];
    if (input == null) {
      continue;
    }
    const text = isDate(input) ? value.replaceAll("-", "/") : value;
    typeInto(input, text);
    // A date is taken when the keyboard leaves it.
    input.dispatchEvent(new Event("blur", { bubbles: true }));
    await waitFor(`the value to read ${text}`, () => {
      return valueInputs(expression())[index]?.value === text;
    });
  }
}

function valuesOf(expression: FilterExpression): string[] {
  switch (expression.condition) {
    case "is_null":
      return [];
    case "in":
      // With suggestions off, the values are typed as one list.
      return [expression.values.join(",")];
    case "between":
      return [String(expression.from), String(expression.to)];
    default:
      return [String(expression.value)];
  }
}

async function choose(select: () => HTMLElement, label: string): Promise<void> {
  if (textOf(select()) === label) {
    return;
  }
  select().click();
  const option = await waitFor(`option ${label}`, () =>
    elements(document, "mat-option")
      .filter(isVisible)
      .find((candidate) => textOf(candidate) === label),
  ).catch((error) => {
    pressEscape();
    throw error;
  });
  option.click();
  await waitFor(`the dropdown to read ${label}`, () => {
    return textOf(select()) === label;
  });
}

// Closes the editor without saving. It asks before dropping what was entered.
async function discard(editor: HTMLElement): Promise<void> {
  pressEscape();
  editor.querySelector<HTMLElement>("button.cancel")?.click();
  await waitFor(
    "the filter editor to close",
    () => {
      elements(document, "mat-dialog-container button")
        .filter(isVisible)
        .at(-1)
        ?.click();
      return document.querySelector(editorSelector) == null;
    },
    discardWait,
  ).catch(() => undefined);
}

function expressionAt(
  editor: HTMLElement,
  rowIndex: number,
  index: number,
): HTMLElement | undefined {
  const row = rows(editor)[rowIndex];
  return row == null ? undefined : elements(row, expressionSelector)[index];
}

function rows(editor: HTMLElement): HTMLElement[] {
  return elements(editor, ".ng2-filter-expression-definition-container");
}

function valueInputs(expression: HTMLElement): HTMLInputElement[] {
  return (elements(expression, "input") as HTMLInputElement[]).filter(
    isVisible,
  );
}

function isDate(input: HTMLInputElement): boolean {
  return input.classList.contains("mat-datepicker-input");
}

function chips(root: HTMLElement): HTMLElement[] {
  return elements(root, ".common-chip");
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

const pickerSelector = "ng2-selector-dialog";
const editorSelector = "ng2-filter-editor";
const expressionSelector = "ng2-filter-expression-editor";
const outerAdd = ".outer-add-filter-expression-selector";
const discardWait = 3000;
