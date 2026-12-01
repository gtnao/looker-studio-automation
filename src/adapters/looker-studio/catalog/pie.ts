import {
  type barColorings,
  fontSizes,
  type rowEnds,
  seriesCounts,
  type sliceLabels,
  type textContrasts,
} from "@/domain/chart/choices";
import type { PieOptions } from "@/domain/chart/pie";
import {
  colorControl,
  fieldSelectControl,
  numberControl,
  numberOrAutoSelectControl,
  numberSelectControl,
  pressControl,
  radioControl,
  selectControl,
  switchControl,
} from "../controls";
import { type Bindings, setup, style } from "./binding";
import { legendBindings } from "./cartesian";
import {
  backgroundBindings,
  chartHeaderBindings,
  fontFamilyControl,
  titleBindings,
} from "./style";

export const pieBindings: Bindings<PieOptions> = {
  setup: {
    drillDown: setup("hierarchyToggle", switchControl()),
    defaultDrillDownLevel: setup("defaultDimension", fieldSelectControl()),
    optionalMetrics: setup("metricSelectorToggle", switchControl()),
    metricSliders: setup("metricSliderToggle", switchControl()),
    slices: {
      from: setup(
        "topOrBottom",
        radioControl<(typeof rowEnds)[number]>({
          top: "false",
          bottom: "true",
        }),
      ),
      showAll: setup("maxRows", pressControl()),
      count: setup("rowsToDisplay", numberSelectControl(seriesCounts)),
      groupOthers: setup("includeTotalOthers", switchControl()),
    },
    interactions: {
      crossFilter: setup("applyFilter", switchControl()),
      changeSorting: setup("enableSorting", switchControl()),
    },
  },
  style: {
    title: titleBindings,
    slicePadding: style("slicePadding", numberControl()),
    sliceCornerRadius: style("sliceCornerRadius", numberControl()),
    hole: style("pieHole", numberControl()),
    coloring: {
      by: style(
        "coordinatedColoring",
        radioControl<(typeof barColorings)[number]>({
          single: "single",
          position: "position",
          dimension_value: "content",
        }),
      ),
      color: style("multiColor", colorControl()),
      othersColor: style("othersColor", colorControl()),
    },
    labels: {
      text: style(
        "sliceText",
        selectControl<(typeof sliceLabels)[number]>({
          none: "なし",
          percent: "割合",
          label: "ラベル",
          value: "値",
        }),
      ),
      fontFamily: style("sliceFont", fontFamilyControl()),
      fontSize: style(
        "sliceFontSize",
        numberOrAutoSelectControl(fontSizes, (size) => `${size}px`, "自動"),
      ),
      fontColor: style("sliceFontColor", colorControl()),
      contrast: style(
        "contrastCorrection",
        selectControl<(typeof textContrasts)[number]>({
          none: "なし",
          low: "低",
          medium: "中",
          high: "高",
        }),
      ),
    },
    legend: legendBindings,
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};
