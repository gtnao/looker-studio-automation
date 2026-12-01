import type { Control } from "./controls";
import { typeInto } from "./dom";
import { sleep, waitFor } from "./wait";

// Replaces the text of the selected text element.
export async function writeText(text: string): Promise<void> {
  const editor = await textEditor();
  selectAll(editor);
  document.execCommand("insertText", false, text);
  await waitFor(`the text to read ${text}`, () => {
    return (editor.textContent ?? "").trim() === text.trim();
  });
}

// A control of one of the letters' options. The editor applies these to the
// text selected, so the whole text is selected first. The panel's own field
// can show the option on while the text does not have it, so the option is
// read from the text as it is drawn.
export function onWholeText<Value>(
  control: Control<Value>,
  drawn: (letters: CSSStyleDeclaration, underlined: boolean) => Value,
): Control<Value> {
  const read = () => {
    const editor = textEditorNow();
    if (editor == null) {
      return undefined;
    }
    const letters = firstLetters(editor);
    return drawn(getComputedStyle(letters), isUnderlined(letters, editor));
  };
  return {
    read,
    set: async (cell, value) => {
      selectAll(await textEditor());
      // The panel takes up the new selection a moment later, and until then
      // sets the option for letters typed next.
      await sleep(selectionWait);
      if (read() !== value) {
        await control.set(cell, value);
      }
    },
  };
}

// The element around the first of the text's letters.
function firstLetters(editor: HTMLElement): HTMLElement {
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
  return walker.nextNode()?.parentElement ?? editor;
}

// An underline is drawn by the element that asks for it, and does not show
// in the style of the elements inside.
function isUnderlined(letters: HTMLElement, editor: HTMLElement): boolean {
  for (
    let element: HTMLElement | null = letters;
    element != null && editor.contains(element);
    element = element.parentElement
  ) {
    if (getComputedStyle(element).textDecorationLine.includes("underline")) {
      return true;
    }
  }
  return false;
}

// A number the editor takes when Enter is pressed in its field.
export function enteredNumberControl(): Control<number> {
  const input = (cell: HTMLElement) => {
    const found = cell.querySelector<HTMLInputElement>("input");
    if (found == null) {
      throw new Error("The field has no input");
    }
    return found;
  };
  return {
    read: (cell) => Number(input(cell).value),
    set: async (cell, value) => {
      typeInto(input(cell), String(value));
      input(cell).dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          keyCode: 13,
          bubbles: true,
        }),
      );
    },
  };
}

function textEditor(): Promise<HTMLElement> {
  return waitFor("the text's editor", textEditorNow);
}

function textEditorNow(): HTMLElement | null {
  return document.querySelector<HTMLElement>(
    ".lego-component.selected .ng2-textbox-editor",
  );
}

// The editor follows the selection the browser's own command makes. One
// made by hand (a range over the text) it does not see, and it then sets the
// option for letters typed next, not for the text there is.
function selectAll(editor: HTMLElement): void {
  editor.focus();
  document.execCommand("selectAll");
}

const selectionWait = 300;
