import {
  fontFamilies,
  type metricColumnTypes,
  rowsPerPageChoices,
  type tooltipPositions,
} from "@/domain/chart/choices";
import type { TableOptions } from "@/domain/chart/table";
import {
  colorControl,
  customSelectControl,
  fieldSelectControl,
  numberControl,
  numberSelectControl,
  radioControl,
  selectControl,
  switchControl,
  textControl,
} from "../controls";
import { type Bindings, setup, style } from "./binding";
import {
  alignmentControl,
  backgroundBindings,
  borderStyleControl,
  borderWeightControl,
  chartHeaderBindings,
  decimalPrecisionControl,
  fontFamilyControl,
  fontSizeControl,
  missingDataControl,
  orientationControl,
  titleBindings,
} from "./style";

export const tableBindings: Bindings<TableOptions> = {
  setup: {
    drillDown: setup("hierarchyToggle", switchControl()),
    defaultDrillDownLevel: setup("defaultDimension", fieldSelectControl()),
    optionalMetrics: setup("metricSelectorToggle", switchControl()),
    metricSliders: setup("metricSliderToggle", switchControl()),
    rows: {
      mode: setup(
        "paginationOrTopN",
        radioControl({ pagination: "true", top_n: "false" }),
      ),
      perPage: setup("rowsPerPage", numberSelectControl(rowsPerPageChoices)),
      topN: setup("topNRows", numberControl()),
      groupOthers: setup("includeTotalOthers", switchControl()),
      showTotals: setup("showTotals", switchControl()),
      totalsIgnoreCanvasFilters: setup(
        "bypassCanvasFiltersForTotals",
        switchControl(),
      ),
    },
    interactions: {
      crossFilter: setup("applyFilter", switchControl()),
      openLinksInNewTab: setup("openLinksInNewTab", switchControl()),
    },
  },
  style: {
    title: titleBindings,
    orientation: style("orientation", orientationControl()),
    header: {
      show: style("showHeader", switchControl()),
      fontFamily: style("headerFont", headerFontFamilyControl()),
      fontSize: style("headerFontSize", fontSizeControl()),
      fontColor: style("headerFontColor", colorControl()),
      wrapText: style("headerTextWrapping", switchControl()),
      showFieldDescriptions: style("showConceptInfoIcons", switchControl()),
    },
    labels: {
      fontSize: style("fontSize", fontSizeControl()),
      fontColor: style("fontColor", colorControl()),
      totalsLabel: style("totalsLabel", textControl()),
    },
    colors: {
      headerBackground: style("headerColor", colorControl()),
      cellBorder: style("rowBorderColor", colorControl()),
      oddRow: style("oddRowColor", colorControl()),
      evenRow: style("evenRowColor", colorControl()),
    },
    body: {
      showRowNumbers: style("showRowNum", switchControl()),
      autoHeight: style("bodyAutoHeight", switchControl()),
      wrapText: style("bodyTextWrapping", switchControl()),
      horizontalScrolling: style("horizontalScrolling", switchControl()),
      pinnedColumns: style("pinnedColNum", pinnedColumnsControl()),
      tooltipPosition: style(
        "tooltipPosition",
        selectControl<(typeof tooltipPositions)[number]>({
          left: "左",
          right: "右",
          top: "上",
          bottom: "下",
          top_left: "左上",
          top_right: "右上",
          bottom_left: "左下",
          bottom_right: "右下",
        }),
      ),
      missingData: style("missingDataDisplayType", missingDataControl()),
    },
    footer: {
      borderColor: style("footerBorderColor", colorControl()),
      borderWeight: style("footerBorderWeight", borderWeightControl()),
      borderStyle: style("footerBorderStyle", borderStyleControl()),
      compactPagination: style("compactPagination", switchControl()),
    },
    dimensionColumns: (position) => ({
      alignment: style(`dimAlignment${position}`, alignmentControl()),
    }),
    metricColumns: (position) => ({
      type: style(
        `colType${position}`,
        selectControl<(typeof metricColumnTypes)[number]>({
          number: "数値",
          heatmap: "ヒートマップ",
          bar: "棒グラフ",
        }),
      ),
      alignment: style(`colAlignment${position}`, alignmentControl()),
      compactNumbers: style(`compactNumbers${position}`, switchControl()),
      decimalPrecision: style(
        `decimalPrecision${position}`,
        decimalPrecisionControl(),
      ),
      color: style(`colColor${position}`, colorControl()),
      showNumber: style(`colShowNumber${position}`, switchControl()),
      showTarget: style(`colShowTarget${position}`, switchControl()),
      targetValue: style(`colTargetValue${position}`, numberControl()),
      targetColor: style(`colTargetColor${position}`, colorControl()),
      showAxis: style(`colShowAxis${position}`, switchControl()),
      axisFontFamily: style(
        `colAxisFontFamily${position}`,
        fontFamilyControl(),
      ),
      axisFontColor: style(`colAxisFontColor${position}`, colorControl()),
      axisCompactNumbers: style(
        `colAxisCompactNumbers${position}`,
        switchControl(),
      ),
      axisDecimalPrecision: style(
        `colAxisDecimalPrecision${position}`,
        decimalPrecisionControl(),
      ),
    }),
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};

// The header's font may also follow the theme, which the other font fields
// do not offer.
function headerFontFamilyControl() {
  return customSelectControl<"auto" | (typeof fontFamilies)[number]>({
    parse: (label) =>
      label === automaticFont
        ? "auto"
        : fontFamilies.find((font) => font === label),
    matches: (value, label) =>
      value === "auto" ? label === automaticFont : value === label,
  });
}

// The options read "None", "1 (Row Number)", "2 (Category)" and so on: the
// number of columns pinned, then the name of the last of them.
function pinnedColumnsControl() {
  return customSelectControl<number>({
    parse: (label) => (label === "None" ? 0 : Number.parseInt(label, 10)),
    matches: (value, label) =>
      value === 0 ? label === "None" : label.startsWith(`${value} (`),
  });
}

const automaticFont = "（自動）";
