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
