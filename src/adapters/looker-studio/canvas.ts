import { gridSize } from "@/domain/grid";
import type { Rect } from "@/domain/rect";
import type { MenuEntry } from "./catalog/chart-menu";
import { dispatchMouse, elements, isVisible, textOf, typeInto } from "./dom";
import { sleep, waitFor } from "./wait";

// Draws a new chart on the canvas and answers the id the editor gave it. The
// editor leaves the new chart selected.
export async function drawChart(args: {
  menu: MenuEntry;
  rect: Rect;
}): Promise<string> {
  const before = new Set(componentIds());
  const added = () =>
    componentIds().find((candidate) => !before.has(candidate));
  // The editor drops out of drawing when the chart before this one redraws
  // under it, and the drag then draws nothing: the chart is drawn again.
  for (let attempt = 1; ; attempt++) {
    await pickKind(args.menu);
    await dragRect(args.rect);
    try {
      const id = await waitFor("the new chart", added, newChartWait);
      await waitFor(`chart ${id} to be selected`, () => isSelected(id));
      return id;
    } catch (error) {
      if (attempt === drawAttempts) {
        throw error;
      }
    }
  }
}

// Puts a picture on the canvas and answers the id the editor gave it. The
// editor places a picture itself, at the picture's own size, and leaves it
// selected.
export async function insertImage(args: {
  menu: MenuEntry;
  url: string;
  rect: Rect;
}): Promise<string> {
  const before = new Set(componentIds());
  // The editor puts the picture in the middle of what is on screen, so the
  // rect is brought there first: the drags that follow then stay on screen.
  const canvas = document.querySelector<HTMLElement>(canvasSelector);
  if (canvas != null) {
    bringIntoView(canvas, args.rect);
  }
  await pickKind(args.menu);
  const dialog = await waitFor("the image dialog", () =>
    document.querySelector<HTMLElement>(dialogSelector),
  );
  const input = dialog.querySelector<HTMLInputElement>("input");
  const insert = dialog.querySelector<HTMLElement>(insertSelector);
  if (input == null || insert == null) {
    throw new Error("The image dialog has no address field");
  }
  typeInto(input, args.url);
  // The dialog takes the click once it has taken the address in.
  await waitFor("the image dialog to close", () => {
    if (document.querySelector(dialogSelector) == null) {
      return true;
    }
    const box = insert.getBoundingClientRect();
    const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    dispatchMouse(insert, "mousedown", center);
    dispatchMouse(insert, "mouseup", center);
    dispatchMouse(insert, "click", center);
    return false;
  });
  const id = await waitFor(
    "the new image",
    () => componentIds().find((candidate) => !before.has(candidate)),
    newChartWait,
  );
  await waitFor(`image ${id} to be selected`, () => isSelected(id));
  return id;
}

// Selects a component afresh. The panel keeps the properties of the picture
// selected before when the editor selects a new picture by itself.
export async function reselectComponent(id: string): Promise<void> {
  await selectNothing();
  await selectComponent(id);
}

// Selects exactly these components, together.
export async function selectComponents(ids: string[]): Promise<void> {
  await selectNothing();
  const canvas = document.querySelector<HTMLElement>(canvasSelector);
  for (const [index, id] of ids.entries()) {
    // On a page taller than the window the components are not all on
    // screen at once: each is scrolled to, and what is selected stays so.
    if (canvas != null) {
      bringIntoView(canvas, componentRect(id));
      await sleep(scrollWait);
    }
    const { target, point: center } = ownPoint(id);
    // A press with Shift held adds to what is selected. The press alone
    // selects: the click that would follow it opens a control's list, which
    // then lies over the components below the control.
    const keys = { shift: index > 0 };
    dispatchMouse(target, "mousedown", center, keys);
    dispatchMouse(target, "mouseup", center, keys);
    await waitFor(`chart ${id} to be selected`, () => isSelected(id));
  }
  await waitFor("the components to be selected together", () =>
    ids.every(isSelected),
  );
}

// A point of a component that nothing lies over: a panel behind a chart is
// clicked beside the chart, not through it.
function ownPoint(id: string): {
  target: Element;
  point: { x: number; y: number };
} {
  const element = componentElement(id);
  const box = element.getBoundingClientRect();
  const steps = [0.5, 0.1, 0.9, 0.3, 0.7];
  for (const across of steps) {
    for (const down of steps) {
      const point = {
        x: box.x + box.width * across,
        y: box.y + box.height * down,
      };
      const target = document.elementFromPoint(point.x, point.y);
      if (target != null && element.contains(target)) {
        return { target, point };
      }
    }
  }
  throw new Error(`Chart ${id} is covered, or outside the window`);
}

async function selectNothing(): Promise<void> {
  const canvas = document.querySelector<HTMLElement>(canvasSelector);
  if (canvas == null) {
    throw new Error("The report has no canvas");
  }
  const box = canvas.getBoundingClientRect();
  const right = Math.min(box.right, window.innerWidth);
  const bottom = Math.min(box.bottom, window.innerHeight);
  const left = Math.max(box.left, 0);
  const top = Math.max(box.top, 0);
  // A click on the canvas where it is bare selects nothing.
  const bare = [
    { x: right - blankInset, y: bottom - blankInset },
    { x: left + blankInset, y: bottom - blankInset },
    { x: right - blankInset, y: top + blankInset },
    { x: left + blankInset, y: top + blankInset },
  ].find((point) => {
    const target = document.elementFromPoint(point.x, point.y);
    return target != null && target.closest(frameSelector) == null;
  });
  if (bare == null) {
    throw new Error("No part of the canvas on screen is bare");
  }
  const target = document.elementFromPoint(bare.x, bare.y) as Element;
  dispatchMouse(target, "mousedown", bare);
  dispatchMouse(target, "mouseup", bare);
  dispatchMouse(target, "click", bare);
  await waitFor("the selection to be let go", () => {
    return document.querySelector(`${componentSelector}.selected`) == null;
  });
}

// Drags a selected component to a rect: its far corner first, to size it,
// then the whole of it, to where it belongs.
export async function fitRect(id: string, rect: Rect): Promise<void> {
  const canvas = document.querySelector<HTMLElement>(canvasSelector);
  if (canvas == null) {
    throw new Error("The report has no canvas");
  }
  const frame = () => {
    const element = componentElement(id).closest<HTMLElement>(frameSelector);
    if (element == null) {
      throw new Error(`Chart ${id} has no frame`);
    }
    return element;
  };
  const zoom = () =>
    canvas.getBoundingClientRect().width /
    Number.parseFloat(canvas.style.width);

  const placed = componentRect(id);
  bringIntoView(canvas, {
    ...placed,
    width: Math.max(placed.width, rect.width),
    height: Math.max(placed.height, rect.height),
  });
  await sleep(scrollWait);
  let box = frame().getBoundingClientRect();
  const corner = { x: box.right, y: box.bottom };
  await drag(corner, {
    x: box.left + rect.width * zoom(),
    y: box.top + rect.height * zoom(),
  });

  const sized = componentRect(id);
  const left = Math.min(sized.x, rect.x);
  const top = Math.min(sized.y, rect.y);
  bringIntoView(canvas, {
    x: left,
    y: top,
    width: Math.max(sized.x, rect.x) + rect.width - left,
    height: Math.max(sized.y, rect.y) + rect.height - top,
  });
  await sleep(scrollWait);
  box = frame().getBoundingClientRect();
  const origin = canvas.getBoundingClientRect();
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await drag(center, {
    x: origin.x + (rect.x + rect.width / 2) * zoom(),
    y: origin.y + (rect.y + rect.height / 2) * zoom(),
  });
}

// A drag of whatever is at a point of the window to another.
async function drag(
  from: { x: number; y: number },
  to: { x: number; y: number },
): Promise<void> {
  const target = document.elementFromPoint(from.x, from.y);
  if (target == null) {
    throw new Error("Nothing is at the start of the drag");
  }
  dispatchMouse(target, "mousedown", from);
  await sleep(100);
  for (let step = 1; step <= dragSteps; step++) {
    dispatchMouse(document.body, "mousemove", {
      x: from.x + ((to.x - from.x) * step) / dragSteps,
      y: from.y + ((to.y - from.y) * step) / dragSteps,
    });
    await sleep(50);
  }
  dispatchMouse(document.body, "mouseup", to);
  await sleep(dragWait);
}

export async function selectComponent(id: string): Promise<void> {
  if (isSelected(id)) {
    return;
  }
  const box = componentElement(id).getBoundingClientRect();
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const target = document.elementFromPoint(center.x, center.y);
  if (target == null) {
    throw new Error(`Chart ${id} is outside the window`);
  }
  dispatchMouse(target, "mousedown", center);
  dispatchMouse(target, "mouseup", center);
  dispatchMouse(target, "click", center);
  await waitFor(`chart ${id} to be selected`, () => isSelected(id));
}

// What the editor shows in place of a chart it could not draw, or null when
// the chart is drawn.
export function componentError(id: string): string | null {
  const error = componentElement(id).querySelector(errorSelector);
  if (error == null) {
    return null;
  }
  return elements(error, ".error-title, .error-description")
    .map(textOf)
    .join(" ");
}

export function componentRect(id: string): Rect {
  const frame = componentElement(id).closest<HTMLElement>(frameSelector);
  if (frame == null) {
    throw new Error(`Chart ${id} has no frame`);
  }
  return {
    x: Number.parseFloat(frame.style.left),
    y: Number.parseFloat(frame.style.top),
    width: Number.parseFloat(frame.style.width),
    height: Number.parseFloat(frame.style.height),
  };
}

async function pickKind(menu: MenuEntry): Promise<void> {
  if (typeof menu === "string") {
    await pickChartKind(menu);
    return;
  }
  if ("toolbarIcon" in menu) {
    // What is not a chart or a control has a button of its own on the
    // toolbar, told from the others by its icon.
    const shown = () =>
      elements(
        document,
        `${toolbarButtonSelector} mat-icon[data-mat-icon-name="${menu.toolbarIcon}"]`,
      ).find(isVisible);
    if (shown() == null) {
      // A window too narrow for the toolbar folds its last buttons into a
      // second row, which the overflow button unfolds.
      elements(document, overflowSelector).find(isVisible)?.click();
    }
    const button = await waitFor(`the ${menu.toolbarIcon} button`, shown);
    button.click();
    for (const [depth, icon] of (menu.menuIcons ?? []).entries()) {
      // Each choice opens the next menu, over the ones before it.
      const item = await waitFor(`${icon} in the menu`, () => {
        const menus = elements(document, ".mat-mdc-menu-panel").filter(
          isVisible,
        );
        return menus[depth]?.querySelector<HTMLElement>(
          `mat-icon[data-mat-icon-name="${icon}"]`,
        );
      });
      item.click();
    }
    return;
  }
  const addControl = await waitFor("the add control button", () =>
    document.querySelector<HTMLElement>(addControlSelector),
  );
  addControl.click();
  const item = await waitFor(`control ${menu.controlIcon} in the menu`, () =>
    elements(
      document,
      `.mat-mdc-menu-panel button mat-icon[data-mat-icon-name="${menu.controlIcon}"]`,
    ).find(isVisible),
  );
  item.click();
}

async function pickChartKind(menuLabel: string): Promise<void> {
  const addChart = await waitFor("the add chart button", () =>
    document.querySelector<HTMLElement>(addChartSelector),
  );
  addChart.click();
  const item = await waitFor(`chart kind ${menuLabel} in the menu`, () =>
    elements(document, "preset-preview").find(
      (element) =>
        isVisible(element) && element.getAttribute("aria-label") === menuLabel,
    ),
  );
  item.click();
}

// The editor has no inputs for position and size: a chart gets its rect from
// the rectangle dragged on the canvas.
async function dragRect(rect: Rect): Promise<void> {
  // The events go to the drawing region, which covers the whole window, so the
  // coordinates are worked out against the canvas inside it.
  const region = await waitFor("the drawing region", () =>
    document.querySelector<HTMLElement>(drawingRegionSelector),
  );
  const canvas = document.querySelector<HTMLElement>(canvasSelector);
  if (canvas == null) {
    throw new Error("The report has no canvas");
  }
  bringIntoView(canvas, rect);
  const box = canvas.getBoundingClientRect();
  // The canvas's style holds its width in the report's own pixels and its box
  // the width on screen, so their ratio is the zoom.
  const zoom = box.width / Number.parseFloat(canvas.style.width);
  const toScreen = (x: number, y: number) => ({
    x: box.x + x * zoom,
    y: box.y + y * zoom,
  });
  // The editor snaps both corners to its grid (domain/layout.ts), so the drag
  // only has to come nearer to the rect's corners than to any other grid
  // point: it starts and ends a quarter of a cell inside them.
  const start = toScreen(rect.x + inset, rect.y + inset);
  const end = toScreen(
    rect.x + rect.width - inset,
    rect.y + rect.height - inset,
  );

  dispatchMouse(region, "mousedown", start);
  await sleep(100);
  for (let step = 1; step <= dragSteps; step++) {
    dispatchMouse(region, "mousemove", {
      x: start.x + ((end.x - start.x) * step) / dragSteps,
      y: start.y + ((end.y - start.y) * step) / dragSteps,
    });
    await sleep(50);
  }
  dispatchMouse(region, "mouseup", end);
}

// A drag that leaves the part of the report on screen does not end where it
// was aimed, so the report is scrolled until the rect is on screen.
function bringIntoView(canvas: HTMLElement, rect: Rect): void {
  const scroller = canvas.closest<HTMLElement>(scrollerSelector);
  if (scroller == null) {
    return;
  }
  const box = canvas.getBoundingClientRect();
  const view = scroller.getBoundingClientRect();
  const zoom = box.width / Number.parseFloat(canvas.style.width);
  // Where the canvas starts in what the scroller scrolls.
  const canvasTop = box.top - view.top + scroller.scrollTop;
  const canvasLeft = box.left - view.left + scroller.scrollLeft;
  scroller.scrollTop = scrollTo({
    start: canvasTop + rect.y * zoom,
    length: rect.height * zoom,
    scrolled: scroller.scrollTop,
    visible: scroller.clientHeight,
  });
  scroller.scrollLeft = scrollTo({
    start: canvasLeft + rect.x * zoom,
    length: rect.width * zoom,
    scrolled: scroller.scrollLeft,
    visible: scroller.clientWidth,
  });
}

// How far to scroll along one axis for a span to be on screen: no further
// than it takes.
function scrollTo(span: {
  start: number;
  length: number;
  scrolled: number;
  visible: number;
}): number {
  if (span.start < span.scrolled) {
    return span.start;
  }
  if (span.start + span.length > span.scrolled + span.visible) {
    return span.start + span.length - span.visible;
  }
  return span.scrolled;
}

function componentIds(): string[] {
  return elements(document, componentSelector).flatMap(
    (element) => element.className.match(componentIdPattern) ?? [],
  );
}

function componentElement(id: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(
    `${componentSelector}.${id}`,
  );
  if (element == null || !isVisible(element)) {
    throw new Error(`Chart ${id} is not on the page`);
  }
  return element;
}

function isSelected(id: string): boolean {
  return document.querySelector(`${componentSelector}.${id}.selected`) != null;
}

const addChartSelector = 'button[aria-label="グラフを追加"]';
// Other parts of the editor carry the same icons, so the toolbar's own buttons
// are told by their wrapper.
const toolbarButtonSelector = "icon-action-button button";
const overflowSelector = ".overflow-button button";
const drawingRegionSelector = ".add-by-drawing-region";
const canvasSelector = ".reportArea";
const scrollerSelector = ".mainBlock";
const frameSelector = ".lego-component-repeat";
const componentSelector = ".lego-component";
const errorSelector = "ng2-component-error";
const componentIdPattern = /\bcd-[a-z0-9]+\b/;

const inset = gridSize / 4;
const dragSteps = 6;

const scrollWait = 300;
const blankInset = 30;
const dragWait = 800;
const dialogSelector = "mat-dialog-container";
const insertSelector = ".insert-button";

const drawAttempts = 3;
const newChartWait = 5000;
const addControlSelector = 'button[aria-label="コントロールを追加"]';
