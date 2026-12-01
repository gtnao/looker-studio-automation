import { elements, isVisible, pressEscape, textOf } from "./dom";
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

// A dialog the editor put up on its own, over whatever was being done: it
// could not save the report, or lost its connection. Answers what the dialog
// says, having closed it, or null when there is none.
export function closeUnexpectedDialog(): string | null {
  const dialog = elements(document, "mat-dialog-container")
    .filter(isVisible)
    .find((candidate) => candidate.querySelector(ownDialogSelector) == null);
  if (dialog == null) {
    return null;
  }
  const heading = dialog.querySelector("h1, h2, h3, [mat-dialog-title]");
  const said = textOf(heading ?? dialog).slice(0, maxSaidLength);
  // The last button closes the dialog. The ones before it act on the report
  // (reload it, discard the changes).
  elements(dialog, "button").filter(isVisible).at(-1)?.click();
  return said;
}

const maxSaidLength = 120;

// The dialogs a step opens itself.
const ownDialogSelector =
  "color-dialog, custom-color-picker, .add-a-value-dialog";

const overlaySelector = [
  ".mat-mdc-menu-panel",
  "mat-option",
  "ng2-selector-dialog",
  "datasource-selector-dialog",
  "ng2-date-picker-dialog",
  "ng2-concept-menu",
  "color-dialog",
  "custom-color-picker",
  "md-dialog",
].join(", ");
