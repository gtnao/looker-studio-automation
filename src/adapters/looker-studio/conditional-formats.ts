import type { FormatExpression } from "@/domain/conditional-format";
import type { PlannedFormat } from "@/domain/plan";
import {
  conditionalFormatCell,
  formatConditionLabels,
} from "./catalog/conditional-format";
import { colorControl } from "./controls";
import { elements, isVisible, pressEscape, textOf, typeInto } from "./dom";
import { pickField } from "./fields";
import { cellNow, findCell } from "./panel";
import { waitFor } from "./wait";

// Makes the selected chart hold exactly these conditional formats. The style
// tab must be open.
export async function setConditionalFormatList(
  formats: PlannedFormat[],
): Promise<void> {
  const start = count(await findCell(conditionalFormatCell));
  if (start > 0) {
    // A format cannot be read back from the panel, which shows only how many
    // there are, so a chart that has some cannot be brought to these.
    throw new Error(`The chart already has ${start} conditional format(s)`);
  }
  for (const [index, format] of formats.entries()) {
    required(await findCell(conditionalFormatCell), addButton).click();
    await createFormat(format);
    await waitFor(`conditional format ${index + 1} to be listed`, () => {
      const cell = cellNow(conditionalFormatCell);
      return cell != null && count(cell) === index + 1;
    });
  }
}

async function createFormat(format: PlannedFormat): Promise<void> {
  const editor = await waitFor("the conditional format editor", () =>
    document.querySelector<HTMLElement>(editorSelector),
  );
  // The editor goes on drawing itself for a moment after it shows, and a
  // field picked before it is done takes away its choice of what to color:
  // the rule can then not be saved.
  let drawn = editor.innerHTML.length;
  let since = Date.now();
  await waitFor("the conditional format editor to be drawn", () => {
    const now = editor.innerHTML.length;
    if (now !== drawn) {
      drawn = now;
      since = Date.now();
    }
    return Date.now() - since >= drawnFor;
  });
  try {
    // The rule is filled in from its first expression to its last, so the
    // one being filled in is always the last the editor shows. How the
    // editor nests them changes with how many there are.
    let count = 0;
    for (const row of format.rows) {
      for (const [index, expression] of row.entries()) {
        if (count > 0) {
          const last = expressions(editor).at(-1);
          const add =
            index > 0
              ? last?.querySelector<HTMLElement>("button.or-button")
              : elements(editor, "button.and-button").at(-1);
          if (add == null) {
            throw new Error("The rule takes no more expressions");
          }
          add.click();
        }
        count++;
        const position = count;
        // The editor draws an expression a moment after it makes room for it.
        await waitFor(`expression ${position} of the rule`, () => {
          return expressions(editor).length === position;
        });
        await fillExpression(() => {
          const now = expressions(editor)[position - 1];
          if (now == null) {
            throw new Error(
              "The rule lost an expression while it was filled in",
            );
          }
          return now;
        }, expression);
      }
    }
    if (format.targetField != null) {
      await choose(
        () => required(editor, "mat-select.select-target-dropdown"),
        format.targetField,
      );
    }
    await setColor(editor, "color", format.fontColor);
    await setColor(editor, "background-color", format.backgroundColor);
    required(editor, "button.save-button").click();
    await waitFor("the conditional format to be saved", () => {
      return document.querySelector(editorSelector) == null;
    });
  } catch (error) {
    pressEscape();
    editor.querySelector<HTMLElement>("button.cancel-button")?.click();
    throw error;
  }
}

// The editor redraws an expression as it is filled in, so each part is looked
// up again in the expression as it is now.
async function fillExpression(
  expression: () => HTMLElement,
  wanted: FormatExpression,
): Promise<void> {
  // A chart that shows one value has no field to choose: its rule is about
  // that value.
  const opener = expression().querySelector<HTMLElement>(
    "button.select-field-dropdown-button",
  );
  const field = wanted.field;
  if (opener == null && field != null) {
    throw new Error(`This chart's rule takes no field, and was given ${field}`);
  }
  if (opener != null) {
    if (field == null) {
      throw new Error("This chart's rule needs a field");
    }
    await pickField(opener, field);
    await waitFor(`the expression to be on ${field}`, () => {
      const name = expression().querySelector(".display-name");
      return name != null && textOf(name) === field;
    });
  }
  await choose(
    () => required(expression(), "mat-select.select-condition-dropdown"),
    formatConditionLabels[wanted.condition],
  );
  if (!("value" in wanted)) {
    return;
  }
  const text = String(wanted.value);
  const value = () =>
    expression().querySelector<HTMLInputElement>("input.input-compare-value");
  typeInto(await waitFor("the value to compare with", value), text);
  await waitFor(`the value to read ${text}`, () => value()?.value === text);
}

async function setColor(
  editor: HTMLElement,
  id: string,
  color: string | undefined,
): Promise<void> {
  if (color == null) {
    return;
  }
  const control = colorControl();
  const button = () =>
    required(editor, `ng2-color-picker-button[data-webdriver-id="${id}"]`);
  await control.set(button(), color);
  await waitFor(`the ${id} to read ${color}`, () => {
    return control.read(button()) === color;
  });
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

function expressions(editor: HTMLElement): HTMLElement[] {
  return elements(editor, expressionSelector);
}

// The panel says how many formats the chart has in a sentence that starts
// with the number, and says nothing when it has none.
function count(cell: HTMLElement): number {
  const said = cell.querySelector(".conditions-count-msg");
  return said == null ? 0 : Number.parseInt(textOf(said), 10);
}

function required(root: HTMLElement, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (element == null) {
    throw new Error(`The editor has no ${selector} here`);
  }
  return element;
}

const editorSelector = "conditions-editor";

// How long the editor's markup stays as it is once it is drawn.
const drawnFor = 600;
const expressionSelector = "conditions-expression-editor";
const addButton = "button.add-button";
