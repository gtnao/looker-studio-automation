import { elements, isVisible } from "./dom";
import { waitFor } from "./wait";

export type PanelTab = "setup" | "style";

// A chart's properties sit under two tabs, and only the open tab's fields are
// in the document.
export async function openTab(tab: PanelTab): Promise<void> {
  const button = await waitFor(`the ${tab} tab`, () => {
    const panel = propertyPanel();
    return panel == null
      ? null
      : elements(panel, "[role=tab]")[tabPositions[tab]];
  });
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
  return waitFor(`the ${key} field`, () => {
    const panel = propertyPanel();
    return panel == null
      ? null
      : elements(panel, `[data-webdriver-cell-key="${key}"]`).find(isVisible);
  });
}

function propertyPanel(): HTMLElement | undefined {
  return elements(document, "article.property-panel").find(isVisible);
}

const tabPositions: Record<PanelTab, number> = { setup: 0, style: 1 };
