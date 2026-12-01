import type { Layout } from "@/domain/layout";
import { numberControl, radioControl } from "../controls";
import { type Bindings, layout } from "./binding";

export type ReportOptions = { layout: Layout };

export const reportBindings: Bindings<ReportOptions> = {
  layout: {
    canvasWidth: layout("canvasWidth", numberControl()),
    canvasHeight: layout("canvasHeight", numberControl()),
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
