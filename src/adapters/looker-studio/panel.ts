import { elements, isVisible } from "./dom";
import { waitFor } from "./wait";

// A chart's properties sit under setup and style, the report's under theme and
// layout.
export type PanelTab = "setup" | "style" | "theme" | "layout";

// The panel shows two tabs, and only the open tab's fields are in the
// document.
export async function openTab(tab: PanelTab): Promise<void> {
  // What has few properties (a text) shows them all at once, without tabs.
  const tabbed = await waitFor("the properties", () => {
    const panel = propertyPanel();
    if (panel == null) {
      return null;
    }
    const tabs = elements(panel, "[role=tab]");
    const fields = elements(panel, "[data-webdriver-cell-key]");
    return tabs.length > 0 || fields.length > 0 ? { tabs } : null;
  });
  const button = tabbed.tabs[tabPositions[tab]];
  if (button == null) {
    return;
  }
  if (button.getAttribute("aria-selected") !== "true") {
    button.click();
  }
  await waitFor(`the ${tab} tab to open`, () => {
    return button.getAttribute("aria-selected") === "true";
  });
}

// A field of the open tab, by the key the editor itself gives it. The key does
// not change with the language the editor is shown in, as labels do.
export function findCell(key: string): Promise<HTMLElement> {
  return waitFor(`the ${key} field`, () => cellNow(key));
}

export function cellNow(key: string): HTMLElement | undefined {
  const panel = propertyPanel();
  return panel == null
    ? undefined
    : elements(panel, `[data-webdriver-cell-key="${key}"]`).find(isVisible);
}

// How many fields the open tab shows.
export function fieldCount(): number {
  const panel = propertyPanel();
  return panel == null
    ? 0
    : elements(panel, "[data-webdriver-cell-key]").filter(isVisible).length;
}

// Shows the report's own properties in the panel, in place of a chart's.
export async function showReportPanel(): Promise<void> {
  if (reportPanelCells.some((key) => cellNow(key) != null)) {
    return;
  }
  const button = document.querySelector<HTMLElement>(reportPanelButton);
  if (button == null) {
    throw new Error("The editor has no theme and layout button");
  }
  // The button also closes the panel, so it is clicked only when shut.
  button.click();
  await waitFor("the report's properties", () =>
    reportPanelCells.some((key) => cellNow(key) != null),
  );
}

function propertyPanel(): HTMLElement | undefined {
  return elements(document, "article.property-panel").find(isVisible);
}

const tabPositions: Record<PanelTab, number> = {
  setup: 0,
  style: 1,
  theme: 0,
  layout: 1,
};

const reportPanelButton = 'button[aria-label="テーマとレイアウト"]';

// A field of each of the report's two tabs: one of them is on screen whenever
// the panel shows the report.
const reportPanelCells = ["theme", "snapMode"];
