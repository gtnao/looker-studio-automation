import type { OptionPath, OptionValue } from "@/domain/chart/options";
import type { Control } from "../controls";
import type { PanelTab } from "../panel";

// Where an option is in the editor: the tab, the field's key, and the kind of
// field it is.
export type Binding<Value> = {
  tab: PanelTab;
  cell: string;
  control: Control<Value>;
  // For an option of an item the chart has only once it is added (a
  // reference line): the field whose button adds an item.
  addWith?: string;
};

// The bindings of a chart's options, in the shape of the options themselves,
// so an option the definition gains has no binding until one is written and
// the compiler says so. A list of option groups is bound by a function of the
// item's position, counted from 1 as the editor's keys count.
export type Bindings<Options> = {
  [Key in keyof Options]-?: NonNullable<Options[Key]> extends OptionValue
    ? Binding<NonNullable<Options[Key]>>
    : NonNullable<Options[Key]> extends (infer Item)[]
      ? (position: number) => Bindings<Item>
      : Bindings<NonNullable<Options[Key]>>;
};

export function setup<Value>(cell: string, control: Control<Value>) {
  return { tab: "setup", cell, control } satisfies Binding<Value>;
}

export function style<Value>(cell: string, control: Control<Value>) {
  return { tab: "style", cell, control } satisfies Binding<Value>;
}

// The binding of an option that belongs to an item added with a button.
export function added<Value>(
  addWith: string,
  binding: Binding<Value>,
): Binding<Value> {
  return { ...binding, addWith };
}

export function layout<Value>(cell: string, control: Control<Value>) {
  return { tab: "layout", cell, control } satisfies Binding<Value>;
}

export function bindingAt(
  bindings: unknown,
  path: OptionPath,
): Binding<OptionValue> {
  let node = bindings;
  for (const key of path) {
    if (typeof key === "number" && typeof node === "function") {
      node = node(key + 1);
    } else if (typeof node === "object" && node != null && key in node) {
      node = (node as Record<string | number, unknown>)[key];
    } else {
      throw new Error(`No field is known for option ${path.join(".")}`);
    }
  }
  if (!isBinding(node)) {
    throw new Error(`Option ${path.join(".")} is a group, not an option`);
  }
  return node;
}

function isBinding(node: unknown): node is Binding<OptionValue> {
  return typeof node === "object" && node != null && "control" in node;
}
