import {
  fontSizes,
  type treemapColorings,
  type treemapColorSources,
  type treemapLabels,
  treemapLevels,
} from "@/domain/chart/choices";
import type { TreemapOptions } from "@/domain/chart/treemap";
import {
  colorControl,
  fieldSelectControl,
  numberControl,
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
  rowEndControl,
  titleBindings,
} from "./style";

export const treemapBindings: Bindings<TreemapOptions> = {
  setup: {
    drillDown: setup("hierarchyToggle", switchControl()),
    defaultDrillDownLevel: setup("defaultDimension", fieldSelectControl()),
    levels: setup("maxDepth", numberSelectControl(treemapLevels)),
    optionalMetrics: setup("metricSelectorToggle", switchControl()),
    metricSliders: setup("metricSliderToggle", switchControl()),
    colorBy: setup(
      "colorBy",
      radioControl<(typeof treemapColorSources)[number]>({
        metric: "0",
        dimension: "1",
      }),
    ),
    multiTone: setup("multiTone", switchControl()),
    rows: {
      from: setup("topOrBottom", rowEndControl()),
      showAll: setup("maxRows", pressControl()),
      count: setup("rowsToDisplay", numberControl()),
      groupOthers: setup("includeTotalOthers", switchControl()),
    },
    interactions: {
      crossFilter: setup("applyFilter", switchControl()),
    },
  },
  style: {
    title: titleBindings,
    showBranchHeader: style("showHeader", switchControl()),
    branchHeaderColor: style("headerColor", colorControl()),
    showScale: style("showScale", switchControl()),
    cornerRadius: style("cornerRadius", numberControl()),
    coloring: {
      mode: style(
        "color",
        radioControl<(typeof treemapColorings)[number]>({
          single: "1",
          gradient: "0",
        }),
      ),
      color: style("singleColor", colorControl()),
      maxColor: style("maxColor", colorControl()),
      midColor: style("midColor", colorControl()),
      minColor: style("minColor", colorControl()),
      othersColor: style("othersColor", colorControl()),
    },
    labels: {
      text: style(
        "textValueOption",
        selectControl<(typeof treemapLabels)[number]>({
          none: "なし",
          dimension: "ディメンションのみ",
          dimension_and_value: "ディメンションと指標（値）",
          dimension_and_percent: "ディメンションと指標（%）",
        }),
      ),
      fontFamily: style("fontFamily", fontFamilyControl()),
      fontSize: style(
        "fontSize",
        numberSelectControl(fontSizes, (size) => `${size}px`),
      ),
      fontColor: style("fontColor", colorControl()),
    },
    legend: legendBindings,
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};
