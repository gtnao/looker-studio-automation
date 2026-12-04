export function elements(root: ParentNode, selector: string): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(selector)];
}

// The editor keeps collapsed and inactive controls in the document at zero
// size, so only an element with a size is one a person could click.
export function isVisible(element: Element): boolean {
  const box = element.getBoundingClientRect();
  return box.width > 0 && box.height > 0;
}

export function textOf(element: Element): string {
  return (element.textContent ?? "").trim();
}

export function dispatchMouse(
  target: Element,
  type: "mousedown" | "mousemove" | "mouseup" | "click",
  point: { x: number; y: number },
  keys: { shift?: boolean } = {},
): void {
  target.dispatchEvent(
    new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      composed: true,
      view: window,
      clientX: point.x,
      clientY: point.y,
      button: 0,
      shiftKey: keys.shift === true,
      buttons: type === "mousedown" || type === "mousemove" ? 1 : 0,
      // The editor ignores a click whose detail is 0, taking it for one a
      // screen reader made.
      detail: 1,
    }),
  );
}

// Angular does not see a value assigned to an input: it listens for the events
// typing fires, after the browser's own setter has run.
export function typeInto(input: HTMLInputElement, value: string): void {
  input.focus();
  const setter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set;
  if (setter == null) {
    throw new Error("The input has no value setter");
  }
  setter.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

// Writes a label that is edited in place, and leaves it so that the editor
// keeps what was written. A script pasted into the console runs while the
// page is out of focus, where the browser types nothing and tells no element
// that it was entered or left: the text is set, and the events are sent.
export function writeLabel(label: HTMLElement, text: string): void {
  label.dispatchEvent(new FocusEvent("focus"));
  label.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
  label.textContent = text;
  label.dispatchEvent(
    new InputEvent("input", {
      bubbles: true,
      inputType: "insertText",
      data: text,
    }),
  );
  label.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Enter", keyCode: 13, bubbles: true }),
  );
  label.dispatchEvent(new FocusEvent("blur"));
  label.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
}

export function pressEscape(): void {
  document.body.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", keyCode: 27, bubbles: true }),
  );
}
