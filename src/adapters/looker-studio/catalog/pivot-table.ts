import type { barScalings, metricColumnTypes } from "@/domain/chart/choices";
import type { PivotTableOptions } from "@/domain/chart/pivot-table";
import {
  colorControl,
  fieldSelectControl,
  numberControl,
  radioControl,
  selectControl,
  switchControl,
  textControl,
} from "../controls";
import { type Bindings, setup, style } from "./binding";
import {
  backgroundBindings,
  chartHeaderBindings,
  decimalPrecisionControl,
  fontFamilyControl,
  fontSizeControl,
  missingDataControl,
  textContrastControl,
  titleBindings,
} from "./style";

export const pivotTableBindings: Bindings<PivotTableOptions> = {
  setup: {
    expandCollapse: setup("hierarchyToggle", switchControl()),
    defaultExpandLevel: setup("defaultDimension", fieldSelectControl()),
    optionalMetrics: setup("metricSelectorToggle", switchControl()),
    subtotals: setup("showRowRollup", switchControl()),
    rowTotals: setup("showRowGrandRollup", switchControl()),
    columnTotals: setup("showColGrandRollup", switchControl()),
    rowLimit: setup("rowRowsCount0", numberControl()),
    columnLimit: setup("columnRowsCount0", numberControl()),
    groupOtherRows: setup("rowIncludeOthers0", switchControl()),
    groupOtherColumns: setup("columnIncludeOthers0", switchControl()),
    interactions: {
      crossFilter: setup("applyFilter", switchControl()),
      openLinksInNewTab: setup("openLinksInNewTab", switchControl()),
    },
  },
  style: {
    title: titleBindings,
    header: {
      fontFamily: style("headerFont", fontFamilyControl()),
      fontSize: style("headerFontSize", fontSizeControl()),
      fontColor: style("headerFontColor", colorControl()),
      wrapColumnHeaders: style("columnHeaderTextWrapping", switchControl()),
      wrapRowHeaders: style("rowHeaderTextWrapping", switchControl()),
    },
    colors: {
      headerBackground: style("headerColor", colorControl()),
      cellBorder: style("rowBorderColor", colorControl()),
      highlight: style("highlight", colorControl()),
      oddRow: style("oddRowColor", colorControl()),
      evenRow: style("evenRowColor", colorControl()),
    },
    labels: {
      fontFamily: style("fontFamily", fontFamilyControl()),
      fontSize: style("fontSize", fontSizeControl()),
      fontColor: style("fontColor", colorControl()),
      grandTotalLabel: style("grandTotalLabel", textControl()),
      subtotalLabel: style("subtotalLabel", textControl()),
    },
    missingData: style("missingDataDisplayType", missingDataControl()),
    heatmapTextContrast: style("contrastCorrection", textContrastControl()),
    metricColumns: (position) => ({
      type: style(
        `colType${position}`,
        selectControl<(typeof metricColumnTypes)[number]>({
          number: "数値",
          heatmap: "ヒートマップ",
          bar: "棒グラフ",
        }),
      ),
      compactNumbers: style(`compactNumbers${position}`, switchControl()),
      decimalPrecision: style(
        `decimalPrecision${position}`,
        decimalPrecisionControl(),
      ),
      color: style(`colColor${position}`, colorControl()),
      showNumber: style(`colShowNumber${position}`, switchControl()),
      barScaling: style(
        `barScaling${position}`,
        radioControl<(typeof barScalings)[number]>({
          zero: "scaling-zero",
          minimum: "scaling-min",
        }),
      ),
    }),
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};
