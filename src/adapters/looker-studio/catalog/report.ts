import { themes } from "@/domain/chart/choices";
import type {
  displayModes,
  headerVisibilities,
  Layout,
  navigationTypes,
  ViewMode,
} from "@/domain/layout";
import {
  type Control,
  colorControl,
  numberControl,
  radioControl,
  selectControl,
  switchControl,
} from "../controls";
import { elements } from "../dom";
import { enteredNumberControl } from "../text";
import { type Bindings, layout, style } from "./binding";

export type ReportOptions = {
  theme: { preset: (typeof themes)[number] };
  layout: Layout;
  viewMode: ViewMode;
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
  viewMode: {
    header: layout(
      "viewModeheaderOptions",
      selectControl<(typeof headerVisibilities)[number]>({
        always: "常に表示",
        auto_hide: "自動非表示",
        initially_hidden: "最初は非表示",
      }),
    ),
    navigation: layout(
      "viewModeNavOptions",
      selectControl<(typeof navigationTypes)[number]>({
        left: "左",
        tab: "タブ",
        top_left: "左上",
        hidden: "非表示",
      }),
    ),
    displayMode: layout(
      "viewModeScaleOptions",
      radioControl<(typeof displayModes)[number]>({
        fit_to_width: "scale-auto",
        actual_size: "scale-fixed",
      }),
    ),
    margin: layout("viewModeMarginOption", switchControl()),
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
export const pagesMenu = {
  menu: "ページ",
  newPage: 0,
  pageSettings: 3,
  pageList: 4,
};

// The options of one page, in the panel of the current page's settings.
export const pageBindings = {
  backgroundColor: style("pageBGColor", colorControl()),
  canvasSize: style(
    "canvasSizeOptions",
    selectControl({ custom: "カスタム", auto: "自動" }),
  ),
  canvasWidth: style("canvasWidth", canvasControl("width")),
  canvasHeight: style("canvasHeight", canvasControl("height")),
};

// A field only the panel of the current page's settings has.
export const pageSettingsCell = "canvasSizeOptions";

// The menu bar's menu for arranging what is selected, by its label, and where
// its items are in it.
export const arrangeMenu = {
  menu: "配置",
  toReportLevel: 4,
  toPageLevel: 5,
  group: 6,
  ungroup: 7,
};

// A table's own menu, which a right click on it opens, sizes its columns from
// a menu within it.
export const columnMenu = {
  item: "列のサイズを変更",
  widths: { fit_to_data: "データに合わせる", even: "均等に揃える" },
};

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
// yet, so the size is read from the canvas itself. The page shown may have a
// size of its own, though, and its canvas then says nothing of the report's:
// the field is all there is to read.
function canvasControl(side: "width" | "height"): Control<number> {
  const entered = enteredNumberControl();
  const drawn = () =>
    Number.parseFloat(
      document.querySelector<HTMLElement>(".reportArea")?.style[side] ?? "",
    );
  let pageHasItsOwn = false;
  return {
    read: (cell) => (pageHasItsOwn ? entered.read(cell) : drawn()),
    set: async (cell, value) => {
      pageHasItsOwn = entered.read(cell) !== drawn();
      await entered.set(cell, value);
    },
  };
}

// The title of the dialog that tells of a request the editor was refused.
export const systemErrorTitle = "システムエラー";
