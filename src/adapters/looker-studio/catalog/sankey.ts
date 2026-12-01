import {
  type barColorings,
  fontSizes,
  rowLimits,
  type sankeyFilterEnds,
  sankeyIterations,
  type sankeyLinkColors,
  sankeyNodePaddings,
  sankeyNodeThicknesses,
} from "@/domain/chart/choices";
import type { SankeyOptions } from "@/domain/chart/sankey";
import {
  colorControl,
  numberSelectControl,
  pressControl,
  radioControl,
  selectControl,
  switchControl,
} from "../controls";
import { type Bindings, setup, style } from "./binding";
import {
  backgroundBindings,
  chartHeaderBindings,
  fontFamilyControl,
  titleBindings,
} from "./style";

export const sankeyBindings: Bindings<SankeyOptions> = {
  setup: {
    rowLimit: setup("row", numberSelectControl(rowLimits)),
    interactions: {
      crossFilter: setup("applyFilter", switchControl()),
      filterBy: setup(
        "crossFilterMode",
        selectControl<(typeof sankeyFilterEnds)[number]>({
          source: "開始",
          target: "終了",
          both: "開始と終了",
        }),
      ),
    },
  },
  style: {
    title: titleBindings,
    coloring: {
      by: style(
        "coordinatedColoring",
        radioControl<(typeof barColorings)[number]>({
          single: "single",
          position: "position",
          dimension_value: "content",
        }),
      ),
    },
    labels: {
      fontFamily: style("fontFamily", fontFamilyControl()),
      fontSize: style(
        "fontSize",
        numberSelectControl(fontSizes, (size) => `${size}px`),
      ),
      fontColor: style("fontColor", colorControl()),
      bold: style("boldText", pressControl()),
    },
    linkColor: style(
      "linkColorMode",
      selectControl<(typeof sankeyLinkColors)[number]>({
        default: "デフォルト",
        source: "ソースカラー",
        target: "ターゲット カラー",
        gradient: "グラデーション",
      }),
    ),
    iterations: style("iterations", numberSelectControl(sankeyIterations)),
    nodeThickness: style(
      "nodeThickness",
      numberSelectControl(sankeyNodeThicknesses),
    ),
    nodePadding: style("nodePadding", numberSelectControl(sankeyNodePaddings)),
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};
