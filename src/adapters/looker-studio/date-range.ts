import type {
  ComparisonDateRange,
  DateRange,
  FixedDateRange,
} from "@/domain/date-range";
import {
  comparisonFixedPosition,
  comparisonPositions,
  dateRangeCells,
  fixedPosition,
  fixedRangeText,
  presetPositions,
} from "./catalog/date-range";
import { elements, isVisible, textOf } from "./dom";
import { cellNow, findCell } from "./panel";
import { waitFor } from "./wait";

// Gives the selected chart its own dates. The setup tab must be open.
export async function setDateRange(range: DateRange): Promise<void> {
  // A chart takes the report's dates until it is told to take its own, and
  // shows the field for them only then. A date range control has only dates
  // of its own.
  const custom = cellNow(
    dateRangeCells.source,
  )?.querySelector<HTMLInputElement>(customRadio);
  if (custom != null && !custom.checked) {
    custom.click();
  }
  const opener = required(await findCell(dateRangeCells.range), "button");
  await pickRange({
    cellKey: dateRangeCells.range,
    opener,
    position: "preset" in range ? presetPositions[range.preset] : null,
    fixedPosition,
    range,
  });
}

// Makes the selected chart compare its dates against others. The setup tab
// must be open.
export async function setComparisonDateRange(
  range: ComparisonDateRange,
): Promise<void> {
  const toggle = () =>
    required(
      cellNow(dateRangeCells.comparison) ?? document.body,
      "button[role=switch]",
    );
  await findCell(dateRangeCells.comparison);
  if (toggle().ariaChecked !== "true") {
    toggle().click();
  }
  const opener = await waitFor("the comparison's dates", () =>
    cellNow(dateRangeCells.comparison)?.querySelector<HTMLElement>(
      "button.ng2-date-compare-picker-button",
    ),
  );
  await pickRange({
    cellKey: dateRangeCells.comparison,
    opener,
    position: "preset" in range ? comparisonPositions[range.preset] : null,
    fixedPosition: comparisonFixedPosition,
    range,
  });
}

async function pickRange(args: {
  cellKey: string;
  opener: HTMLElement;
  // Where the range is in the menu, or null for a fixed range.
  position: [number, number?] | null;
  fixedPosition: number;
  range: DateRange | ComparisonDateRange;
}): Promise<void> {
  args.opener.click();
  const picker = await waitFor("the date picker", () =>
    document.querySelector<HTMLElement>(pickerSelector),
  );
  let shown: string;
  if (args.position == null) {
    const fixed = args.range as FixedDateRange;
    await chooseFromMenu(picker, [args.fixedPosition]);
    await pickDays(picker, fixed);
    shown = fixedRangeText(fixed.from, fixed.to);
  } else {
    // The field shows the chosen range by the label it has in the menu.
    shown = await chooseFromMenu(picker, args.position);
    if ("includeToday" in args.range && args.range.includeToday != null) {
      await setIncludeToday(picker, args.range.includeToday);
    }
  }
  required(picker, "button.apply-button").click();
  await waitFor("the date picker to close", () => {
    return document.querySelector(pickerSelector) == null;
  });
  await waitFor(`the dates to read ${shown}`, () => {
    const cell = cellNow(args.cellKey);
    return cell != null && textOf(cell).includes(shown);
  });
}

// Chooses the menu's item at a position, and answers its label.
async function chooseFromMenu(
  picker: HTMLElement,
  [position, listPosition]: [number, number?],
): Promise<string> {
  required(picker, "button.date-range-options").click();
  const item = await waitFor(
    "the menu of ranges",
    () => menus()[0]?.[position],
  );
  if (listPosition == null) {
    const label = textOf(item);
    item.click();
    await waitFor("the menu of ranges to close", () => menus().length === 0);
    return label;
  }
  item.click();
  const listed = await waitFor(
    "the list of ranges",
    () => menus()[1]?.[listPosition],
  );
  const label = textOf(listed);
  listed.click();
  await waitFor("the menu of ranges to close", () => menus().length === 0);
  return label;
}

// The menus now open, outermost first, each as its items.
function menus(): HTMLElement[][] {
  return elements(document, ".mat-mdc-menu-panel")
    .filter(isVisible)
    .map((menu) => elements(menu, "[role^=menuitem]"));
}

async function setIncludeToday(
  picker: HTMLElement,
  include: boolean,
): Promise<void> {
  const box = () =>
    picker.querySelector<HTMLInputElement>(
      "mat-checkbox.include-today-checkbox input",
    );
  const first = box();
  if (first == null) {
    throw new Error("This range has no choice of whether to include today");
  }
  if (first.checked !== include) {
    first.click();
  }
  await waitFor(`today to be ${include ? "included" : "left out"}`, () => {
    return box()?.checked === include;
  });
}

// The picker has a calendar for each end of the range. A calendar offers no
// day past the other end, so when the new start is past the old end, the end
// is moved first.
async function pickDays(
  picker: HTMLElement,
  range: FixedDateRange,
): Promise<void> {
  const calendars = elements(picker, "mat-calendar");
  const [start, end] = calendars;
  if (start == null || end == null) {
    throw new Error("The date picker has no calendars for a fixed range");
  }
  try {
    await pickDay(start, range.from);
    await pickDay(end, range.to);
  } catch {
    await pickDay(end, range.to);
    await pickDay(start, range.from);
  }
}

// Moves a calendar to a day by way of its list of years and its list of
// months, which is the same number of clicks however far the day is.
async function pickDay(calendar: HTMLElement, day: string): Promise<void> {
  const [year, month, dayOfMonth] = day.split("-").map(Number) as [
    number,
    number,
    number,
  ];
  const cells = () => elements(calendar, ".mat-calendar-body-cell");
  const numbered = (wanted: number) =>
    cells().find((cell) => Number.parseInt(textOf(cell), 10) === wanted);
  required(calendar, ".mat-calendar-period-button").click();
  await waitFor("the calendar's years", () => cells().length === yearsShown);
  for (let turn = 0; numbered(year) == null; turn++) {
    if (turn === maxYearTurns) {
      throw new Error(`The calendar does not reach ${year}`);
    }
    const first = Number.parseInt(textOf(cells()[0] ?? calendar), 10);
    required(
      calendar,
      year < first
        ? ".mat-calendar-previous-button"
        : ".mat-calendar-next-button",
    ).click();
    await waitFor("the calendar to turn", () => {
      return Number.parseInt(textOf(cells()[0] ?? calendar), 10) !== first;
    });
  }
  click(numbered(year), day);
  await waitFor("the calendar's months", () => cells().length === monthsShown);
  click(cells()[month - 1], day);
  await waitFor("the calendar's days", () => cells().length > monthsShown);
  click(numbered(dayOfMonth), day);
  await waitFor(`the calendar to be on ${day}`, () => {
    const selected = calendar.querySelector(
      ".mat-calendar-body-cell[aria-pressed=true], .mat-calendar-body-cell[aria-selected=true], .mat-calendar-body-cell:has(.mat-calendar-body-selected)",
    );
    return (
      selected != null && Number.parseInt(textOf(selected), 10) === dayOfMonth
    );
  });
}

function click(cell: HTMLElement | undefined, day: string): void {
  if (cell == null || cell.getAttribute("aria-disabled") === "true") {
    throw new Error(`The calendar does not offer ${day}`);
  }
  cell.click();
}

function required(root: HTMLElement, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (element == null) {
    throw new Error(`The editor has no ${selector} here`);
  }
  return element;
}

const pickerSelector = "ng2-date-picker-dialog";
const customRadio = 'input[type=radio][value="custom"]';
const yearsShown = 24;
const monthsShown = 12;
const maxYearTurns = 10;
