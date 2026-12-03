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

// The fields of one series (or column) among several are shown one series at
// a time: a list above them picks the series, after an entry for all of them
// at once. A field numbered for a series that is not the one shown is brought
// up by picking its series, by position, in each such list until it appears.
export async function showItemOf(key: string): Promise<void> {
  const item = Number(key.match(/(\d+)$/)?.[1]);
  if (cellNow(key) != null || Number.isNaN(item)) {
    return;
  }
  const panel = propertyPanel();
  const pickers =
    panel == null
      ? []
      : elements(panel, itemPickerSelector)
          .filter(isVisible)
          .map((cell) => cell.getAttribute("data-webdriver-cell-key") ?? "");
  for (const picker of pickers) {
    const list = cellNow(picker)?.querySelector<HTMLElement>("mat-select");
    if (list == null) {
      continue;
    }
    list.click();
    const options = await waitFor("the list of series", () => {
      const shown = elements(document, "mat-option").filter(isVisible);
      return shown.length > 0 ? shown : null;
    });
    // A list of one series has no entry for all of them.
    const option = options[options.length === 1 ? item - 1 : item];
    // A list without the series is shut by picking what it already shows.
    const shown =
      options.find(
        (candidate) => candidate.getAttribute("aria-selected") === "true",
      ) ?? options[0];
    (option ?? shown)?.click();
    await waitFor(
      "the list of series to shut",
      () => elements(document, "mat-option").filter(isVisible).length === 0,
    );
    if (option == null) {
      continue;
    }
    try {
      await waitFor(`the ${key} field`, () => cellNow(key), itemWait);
      return;
    } catch {
      // Not a list of what this field belongs to.
    }
  }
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

// Shuts the report's own properties, which otherwise stay in the panel over
// those of a component the editor selected by itself.
export async function hideReportPanel(): Promise<void> {
  if (!reportPanelCells.some((key) => cellNow(key) != null)) {
    return;
  }
  document.querySelector<HTMLElement>(reportPanelClose)?.click();
  await waitFor("the report's properties to shut", () =>
    reportPanelCells.every((key) => cellNow(key) == null),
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
// The panel's own button to shut it, labelled with the panel's name and more.
const reportPanelClose = 'button[aria-label^="テーマとレイアウト "]';

// A field of each of the report's two tabs: one of them is on screen whenever
// the panel shows the report.
const reportPanelCells = ["theme", "snapMode"];

const itemPickerSelector = '[data-webdriver-cell-key$="Select"]';
const itemWait = 1500;
