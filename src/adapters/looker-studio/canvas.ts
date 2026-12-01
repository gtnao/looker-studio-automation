import type { Rect } from "@/domain/rect";
import { dispatchMouse, elements, isVisible } from "./dom";
import { openOverlays } from "./overlay";
import { sleep, waitFor } from "./wait";

// Draws a new chart on the canvas and answers the id the editor gave it. The
// editor leaves the new chart selected.
export async function drawChart(args: {
  menuLabel: string;
  rect: Rect;
}): Promise<string> {
  const before = new Set(componentIds());
  await pickChartKind(args.menuLabel);
  await dragRect(args.rect);
  const id = await waitFor("the new chart", () =>
    componentIds().find((candidate) => !before.has(candidate)),
  );
  await waitFor(`chart ${id} to be selected`, () => isSelected(id));
  return id;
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

async function pickChartKind(menuLabel: string): Promise<void> {
  const addChart = await waitFor("the add chart button", () =>
    document.querySelector<HTMLElement>(addChartSelector),
  );
  addChart.click();
  const item = await waitFor(`chart kind ${menuLabel} in the menu`, () =>
    openOverlays()
      .flatMap((overlay) => elements(overlay, "[aria-label]"))
      .find((element) => element.getAttribute("aria-label") === menuLabel),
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
  const box = canvas.getBoundingClientRect();
  // The canvas's style holds its width in the report's own pixels and its box
  // the width on screen, so their ratio is the zoom.
  const zoom = box.width / Number.parseFloat(canvas.style.width);
  const toScreen = (x: number, y: number) => ({
    x: box.x + x * zoom,
    y: box.y + y * zoom,
  });
  // The start is rounded down to a whole pixel and the size up to the grid.
  // Half a pixel in, and half a cell short, both land on the rect asked for
  // whatever the zoom does to the fractions.
  const start = toScreen(rect.x + 0.5, rect.y + 0.5);
  const end = toScreen(
    rect.x + rect.width - halfCell,
    rect.y + rect.height - halfCell,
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
const drawingRegionSelector = ".add-by-drawing-region";
const canvasSelector = ".reportArea";
const frameSelector = ".lego-component-repeat";
const componentSelector = ".lego-component";
const componentIdPattern = /\bcd-[a-z0-9]+\b/;

// Half of the grid the editor snaps a size up to (domain/rect.ts).
const halfCell = 25;
const dragSteps = 6;
