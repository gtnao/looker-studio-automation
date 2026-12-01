import type {
  barColorings,
  funnelLabelFormats,
  funnelLabelPositions,
  funnelPercentBases,
  funnelShapes,
} from "@/domain/chart/choices";
import type { FunnelOptions } from "@/domain/chart/funnel";
import {
  colorControl,
  radioControl,
  selectControl,
  switchControl,
} from "../controls";
import { type Bindings, setup, style } from "./binding";
import { dataLabelsBindings } from "./cartesian";
import {
  backgroundBindings,
  chartHeaderBindings,
  titleBindings,
} from "./style";

const {
  type: _type,
  format: _format,
  compactNumbers: _compactNumbers,
  decimalPrecision: _decimalPrecision,
  ...labelBindings
} = dataLabelsBindings;

export const funnelBindings: Bindings<FunnelOptions> = {
  setup: {
    interactions: {
      crossFilter: setup("applyFilter", switchControl()),
    },
  },
  style: {
    title: titleBindings,
    shape: style(
      "funnelShape",
      selectControl<(typeof funnelShapes)[number]>({
        smooth: "平滑バー",
        stepped: "ステップバー",
        inverted: "逆三角形",
      }),
    ),
    relativeHeights: style("useRelativeHeights", switchControl()),
    dataLabels: {
      ...labelBindings,
      showDimension: style("funnelDataLabelShowDimension", switchControl()),
      showMetric: style("funnelDataLabelShowMetric", switchControl()),
      format: style(
        "dataLabelStyle",
        selectControl<(typeof funnelLabelFormats)[number]>({
          number: "数値",
          percent: "割合",
          number_and_percent: "数値 + 割合",
        }),
      ),
      percentOf: style(
        "funnelDataLabelType",
        selectControl<(typeof funnelPercentBases)[number]>({
          largest: "最大値に対する割合（%）",
          previous: "以前の値に対する割合（%）",
        }),
      ),
      position: style(
        "dataLabelPosition",
        selectControl<(typeof funnelLabelPositions)[number]>({
          outside: "外部",
          auto: "自動",
        }),
      ),
    },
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
      barBorderColor: style("barBorderColor", colorControl()),
    },
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};
