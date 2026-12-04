import { elements, isVisible, pressEscape, textOf, typeInto } from "./dom";
import { waitFor } from "./wait";

// How one kind of field is read and set. `read` answers undefined when the
// field shows nothing that stands for a value.
export type Control<Value> = {
  read(cell: HTMLElement): Value | undefined;
  set(cell: HTMLElement, value: Value): Promise<void>;
};

export function switchControl(): Control<boolean> {
  return {
    read: (cell) =>
      required(cell, "button[role=switch]").ariaChecked === "true",
    set: async (cell) => {
      required(cell, "button[role=switch]").click();
    },
  };
}

// A button that stays pressed.
export function pressControl(): Control<boolean> {
  const button = (cell: HTMLElement) => required(cell, "button[aria-pressed]");
  return {
    read: (cell) => button(cell).ariaPressed === "true",
    set: async (cell) => {
      button(cell).click();
    },
  };
}

// A dropdown whose options are told apart by the label each value carries.
export function selectControl<Value extends string>(
  labels: Record<Value, string>,
): Control<Value> {
  const values = Object.keys(labels) as Value[];
  return customSelectControl({
    parse: (label) => values.find((value) => labels[value] === label),
    matches: (value, label) => labels[value] === label,
  });
}

// A dropdown of numbers, each shown as the number with something around it.
export function numberSelectControl<Value extends number>(
  values: readonly Value[],
  labelOf: (value: Value) => string = String,
): Control<Value> {
  return customSelectControl({
    parse: (label) => values.find((value) => labelOf(value) === label),
    matches: (value, label) => labelOf(value) === label,
  });
}

// A dropdown of numbers that also offers to leave the choice to the editor.
export function numberOrAutoSelectControl<Value extends number>(
  values: readonly Value[],
  labelOf: (value: Value) => string,
  autoLabel: string,
): Control<"auto" | Value> {
  const label = (value: "auto" | Value) =>
    value === "auto" ? autoLabel : labelOf(value);
  const all: readonly ("auto" | Value)[] = ["auto", ...values];
  return customSelectControl({
    parse: (shown) => all.find((value) => label(value) === shown),
    matches: (value, shown) => label(value) === shown,
  });
}

// A dropdown whose options are values of the data (field names).
export function fieldSelectControl(): Control<string> {
  return customSelectControl({
    parse: (label) => label,
    matches: (value, label) => value === label,
  });
}

export function customSelectControl<Value>(rule: {
  parse(label: string): Value | undefined;
  matches(value: Value, label: string): boolean;
}): Control<Value> {
  return {
    read: (cell) => {
      const label = textOf(required(cell, "mat-select"));
      return label === "" ? undefined : rule.parse(label);
    },
    set: async (cell, value) => {
      required(cell, "mat-select").click();
      const option = await waitFor(`option ${String(value)}`, () =>
        // A list that has closed can stay in the document for a moment, so
        // only the options on screen are the ones of this dropdown.
        elements(document, "mat-option")
          .filter(isVisible)
          .find((candidate) => rule.matches(value, textOf(candidate))),
      ).catch((error) => {
        pressEscape();
        throw error;
      });
      option.click();
    },
  };
}

// A row of icon buttons of which one is on. The icons are told apart by the
// name of the icon, which does not change with the editor's language.
export function iconChoiceControl<Value extends string>(
  icons: Record<Value, string>,
): Control<Value> {
  const button = (cell: HTMLElement, value: Value) =>
    required(cell, `mat-icon[data-mat-icon-name="${icons[value]}"]`).closest(
      "button",
    );
  return {
    read: (cell) =>
      (Object.keys(icons) as Value[]).find(
        (value) => button(cell, value)?.ariaChecked === "true",
      ),
    set: async (cell, value) => {
      button(cell, value)?.click();
    },
  };
}

// A button that shows the icon of the choice made and opens a menu of icons.
export function iconMenuControl<Value extends string>(
  icons: Record<Value, string>,
): Control<Value> {
  return {
    read: (cell) => {
      const shown = required(cell, "mat-icon.option-icon").dataset.matIconName;
      return (Object.keys(icons) as Value[]).find(
        (value) => icons[value] === shown,
      );
    },
    set: async (cell, value) => {
      required(cell, "button").click();
      const item = await waitFor(`menu item ${value}`, () =>
        elements(
          document,
          `[role=menuitem] mat-icon[data-mat-icon-name="${icons[value]}"]`,
        ).find(isVisible),
      );
      item.click();
    },
  };
}

// Radio buttons, told apart by the value each carries in the document.
export function radioControl<Value extends string>(
  inputValues: Record<Value, string>,
): Control<Value> {
  const input = (cell: HTMLElement, value: Value) =>
    required(
      cell,
      `input[type=radio][value="${inputValues[value]}"]`,
    ) as HTMLInputElement;
  return {
    read: (cell) =>
      (Object.keys(inputValues) as Value[]).find(
        (value) => input(cell, value).checked,
      ),
    set: async (cell, value) => {
      input(cell, value).click();
    },
  };
}

export function textControl(): Control<string> {
  return {
    read: (cell) => input(cell).value,
    set: async (cell, value) => {
      typeInto(input(cell), value);
      // The editor takes the text when the field is left.
      input(cell).blur();
    },
  };
}

export function numberControl(): Control<number> {
  return {
    // An empty field leaves the number to the editor, which is not the
    // same as zero: an axis left to the editor does not start at zero.
    read: (cell) =>
      input(cell).value.trim() === "" ? Number.NaN : Number(input(cell).value),
    set: async (cell, value) => {
      typeInto(input(cell), String(value));
      // The editor takes a number when Enter is pressed in its field: one
      // only typed is shown, and gone when the chart is next selected.
      input(cell).dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          keyCode: 13,
          bubbles: true,
        }),
      );
      input(cell).blur();
    },
  };
}

// A color, as "#rrggbb" or "transparent".
export function colorControl(): Control<string> {
  return {
    read: (cell) => {
      const preview = required(cell, ".color-preview-cell");
      return colorOf(preview.style.backgroundColor);
    },
    set: async (cell, value) => {
      required(cell, "color-picker-input button").click();
      await pickColor(value);
    },
  };
}

// The color of one of a chart's series. A chart that draws several has a row
// of swatches, one for each series in their order, counted from 1, of which
// only as many as the chart has series are live. A chart of one series has
// an ordinary color field in the row's place.
export function swatchColorControl(position: number): Control<string> {
  const swatch = (cell: HTMLElement) => {
    const found = elements(cell, ".swatch")[position - 1];
    return found?.style.cursor === "pointer" ? found : undefined;
  };
  const single = (cell: HTMLElement) =>
    position === 1 && cell.querySelector(".color-preview-cell") != null;
  return {
    read: (cell) => {
      if (single(cell)) {
        return colorControl().read(cell);
      }
      const found = swatch(cell);
      return found == null ? undefined : colorOf(found.style.backgroundColor);
    },
    set: async (cell, value) => {
      // The row follows the chart's fields a moment after they change.
      const found = await waitFor(
        `the color of series ${position}`,
        () => (single(cell) ? true : swatch(cell)),
        swatchWait,
      );
      if (found === true) {
        await colorControl().set(cell, value);
        return;
      }
      found.click();
      await pickColor(value);
    },
  };
}

const swatchWait = 2500;

// Takes a color in the palette a color field has just opened.
async function pickColor(value: string): Promise<void> {
  const palette = await waitFor("the color palette", () =>
    document.querySelector<HTMLElement>("color-dialog"),
  );
  // The palette's last button opens the picker that takes any color.
  elements(palette, "button").at(-1)?.click();
  const picker = await waitFor("the color picker", () =>
    document.querySelector<HTMLElement>("custom-color-picker"),
  );
  // Hex, then red, green, blue and alpha, ahead of two sliders. They are
  // drawn a moment after the picker itself.
  const [hex, , , , alpha] = await waitFor("the color picker's inputs", () => {
    const inputs = elements(picker, "input:not([type=range])");
    return inputs.length >= 5 ? (inputs as HTMLInputElement[]) : null;
  });
  if (hex == null || alpha == null) {
    throw new Error("The color picker has no hex and alpha inputs");
  }
  if (value === "transparent") {
    typeInto(alpha, "0");
  } else {
    typeInto(hex, value);
    typeInto(alpha, "100");
  }
  // Cancel comes first and done last.
  elements(picker, "button").filter(isVisible).at(-1)?.click();
  // Both go: a picker still closing would be taken for the next color's.
  await waitFor("the color picker to close", () => {
    return (
      document.querySelector("color-dialog") == null &&
      document.querySelector("custom-color-picker") == null
    );
  });
}

function required(cell: HTMLElement, selector: string): HTMLElement {
  const element = cell.querySelector<HTMLElement>(selector);
  if (element == null) {
    throw new Error(`The field has no ${selector}`);
  }
  return element;
}

function input(cell: HTMLElement): HTMLInputElement {
  return required(cell, "input") as HTMLInputElement;
}

// The browser reports a style's color as "rgb(r, g, b)", "rgba(r, g, b, a)"
// or "transparent".
export function colorOf(css: string): string | undefined {
  const parts = css.match(/[\d.]+/g)?.map(Number);
  if (css === "transparent" || parts?.[3] === 0) {
    return "transparent";
  }
  if (parts == null || parts.length < 3) {
    return undefined;
  }
  return `#${parts
    .slice(0, 3)
    .map((part) => part.toString(16).padStart(2, "0"))
    .join("")}`;
}
