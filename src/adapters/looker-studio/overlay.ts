import { elements, isVisible, pressEscape } from "./dom";
import { sleep } from "./wait";

// Menus, option lists and dialogs the editor draws above the page.
export function openOverlays(): HTMLElement[] {
  return elements(document, overlaySelector).filter(isVisible);
}

// A step that failed may have left a menu or a dialog open, and the next step
// would then act on that instead of the panel.
export async function dismissOverlays(): Promise<void> {
  for (let attempt = 0; attempt < 3 && openOverlays().length > 0; attempt++) {
    // The color picker keeps the keyboard and does not close on Escape: its
    // first button cancels it.
    document.querySelector<HTMLElement>("custom-color-picker button")?.click();
    pressEscape();
    await sleep(300);
  }
}

const overlaySelector = [
  ".mat-mdc-menu-panel",
  "mat-option",
  "ng2-selector-dialog",
  "datasource-selector-dialog",
  "color-dialog",
  "custom-color-picker",
  "md-dialog",
].join(", ");
