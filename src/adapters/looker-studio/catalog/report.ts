import { themes } from "@/domain/chart/choices";
import type { Layout } from "@/domain/layout";
import { type Control, numberControl, radioControl } from "../controls";
import { elements } from "../dom";
import { enteredNumberControl } from "../text";
import { type Bindings, layout } from "./binding";

export type ReportOptions = {
  theme: { preset: (typeof themes)[number] };
  layout: Layout;
};

export const reportBindings: Bindings<ReportOptions> = {
  theme: {
    preset: { tab: "theme", cell: "theme", control: positionControl(themes) },
  },
  layout: {
    canvasWidth: layout("canvasWidth", canvasControl("width")),
    canvasHeight: layout("canvasHeight", canvasControl("height")),
    snapTo: layout(
      "snapMode",
      radioControl({ smart_guides: "snap-guidelines", grid: "snap-grid" }),
    ),
    gridSize: layout("gridSize", numberControl()),
    gridPadding: layout("gridPadding", numberControl()),
    gridOffsetX: layout("gridXOffset", numberControl()),
    gridOffsetY: layout("gridYOffset", numberControl()),
  },
};

// The way to the report's colors of dimension values: the menu of the menu
// bar, and the item of that menu. Neither carries anything but its label.
export const valueColorsMenu = {
  menu: "リソース",
  item: "ディメンションの値の色の管理",
};

// The menu bar's menu of pages, by its label, and where its items are in it:
// the positions do not change with the editor's language.
export const pagesMenu = { menu: "ページ", newPage: 0, pageList: 4 };

// The theme is chosen from a row of pictures, which carry only the theme's
// name in the editor's language: they are told apart by their order.
function positionControl<Value extends string>(
  values: readonly Value[],
): Control<Value> {
  const pictures = (cell: HTMLElement) => elements(cell, ".theme-thumbnail");
  return {
    read: (cell) =>
      values[
        pictures(cell).findIndex((picture) =>
          picture.classList.contains("selected"),
        )
      ],
    set: async (cell, value) => {
      pictures(cell)[values.indexOf(value)]?.click();
    },
  };
}

// A side of the canvas. Its field shows a number the editor has not taken
// yet, so the size is read from the canvas itself.
function canvasControl(side: "width" | "height"): Control<number> {
  return {
    read: () =>
      Number.parseFloat(
        document.querySelector<HTMLElement>(".reportArea")?.style[side] ?? "",
      ),
    set: enteredNumberControl().set,
  };
}
