import type { Formula } from "@/domain/calculated-field";
import type { sortDirections } from "@/domain/chart/choices";
import type { Sort } from "@/domain/chart/sort";
import { unnamedFieldLabel } from "./catalog/edit-menu";
import type { SortLayout } from "./catalog/field-slots";
import { radioControl } from "./controls";
import { textOf } from "./dom";
import { addField, pickField, removeLastField, setFieldList } from "./fields";
import { cellNow, findCell } from "./panel";
import { waitFor } from "./wait";

// Makes the selected chart sort by exactly these, in this order. The setup
// tab must be open.
export async function setSorts(
  layout: SortLayout,
  sorts: Sort[],
  formulas: Record<string, Formula> = {},
): Promise<void> {
  if (layout.kind === "numbered") {
    await setNumberedSorts(sorts, formulas);
    return;
  }
  const [sort] = sorts;
  if (sort == null || sorts.length > 1) {
    throw new Error("This chart sorts by exactly one field");
  }
  if (layout.kind === "single") {
    await setSortField(layout.field, sort.field, formulas[sort.field]);
    await setDirection(layout.direction, 1, sort.direction);
    return;
  }
  // Every dimension on the side has a sort of its own, and a dimension left
  // at the editor's sort keeps its rows in an order nobody asked for: the
  // sort is given to each.
  await findCell(`${layout.field}0`);
  for (let level = 0; cellNow(`${layout.field}${level}`) != null; level++) {
    await setSortField(
      `${layout.field}${level}`,
      sort.field,
      formulas[sort.field],
    );
    await setDirection(
      `${layout.direction}${level}`,
      level + 1,
      sort.direction,
    );
  }
}

// A chart with one sort always has a field in it, which is swapped for the
// one asked for. A field the chart made from a formula is taken without its
// name, so the name the sort then shows says nothing against it.
async function setSortField(
  cellKey: string,
  field: string,
  formula?: Formula,
): Promise<void> {
  const shown = () => {
    const name = cellNow(cellKey)?.querySelector(".common-chip .display-name");
    return name == null ? null : textOf(name);
  };
  if (shown() === field) {
    return;
  }
  // The field is redrawn after the chart's other fields change, and is for
  // a moment without the one it holds.
  const swap = await waitFor(
    `the field the chart sorts by`,
    () =>
      cellNow(cellKey)?.querySelector<HTMLElement>(".common-chip .right-half"),
    redrawWait,
  ).catch(() => null);
  if (swap == null) {
    await addField(cellKey, field, formula);
  } else {
    await pickField(swap, field, formula);
  }
  await waitFor(`the chart to sort by ${field}`, () => {
    const name = shown();
    return name === field || name === unnamedFieldLabel;
  });
}

// The editor numbers these sorts from 1, and offers the next one through a
// field of its own that holds nothing but an add button.
async function setNumberedSorts(
  sorts: Sort[],
  formulas: Record<string, Formula>,
): Promise<void> {
  for (const [index, sort] of sorts.entries()) {
    const position = index + 1;
    const formula = formulas[sort.field];
    if (cellNow(fieldCell(position)) == null) {
      await addField(addCell(position), sort.field, formula);
    } else if (formula != null) {
      // A field made for the sort is shown without its name, which a list
      // of fields would take for another field.
      await setSortField(fieldCell(position), sort.field, formula);
    }
    if (formula == null) {
      await setFieldList(fieldCell(position), [sort.field]);
    }
    await setDirection(directionCell(position), position, sort.direction);
  }
  for (let position = sortCount(); position > sorts.length; position--) {
    await removeLastField(await findCell(fieldCell(position)));
    await waitFor(`sort ${position} to be removed`, () => {
      return cellNow(fieldCell(position)) == null;
    });
  }
}

async function setDirection(
  cellKey: string,
  position: number,
  direction: Sort["direction"],
): Promise<void> {
  const settled = () => {
    const cell = cellNow(cellKey);
    return cell != null && directionControl.read(cell) === direction;
  };
  if (!settled()) {
    await directionControl.set(await findCell(cellKey), direction);
  }
  await waitFor(`sort ${position} to be ${direction}`, settled);
}

function sortCount(): number {
  let count = 0;
  while (cellNow(fieldCell(count + 1)) != null) {
    count++;
  }
  return count;
}

function fieldCell(position: number): string {
  return `sortConcept${position}`;
}

function directionCell(position: number): string {
  return `sortDir${position}`;
}

function addCell(position: number): string {
  return `addSort${position}`;
}

const directionControl = radioControl<(typeof sortDirections)[number]>({
  descending: "1",
  ascending: "0",
});

// How long a sort's field is given to be redrawn. A sort that holds no field
// never shows one, and is then given its first.
const redrawWait = 1500;
