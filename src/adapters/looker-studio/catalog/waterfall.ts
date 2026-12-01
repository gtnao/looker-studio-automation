import type { insideOutside, waterfallTotals } from "@/domain/chart/choices";
import type { WaterfallOptions } from "@/domain/chart/waterfall";
import {
  colorControl,
  fieldSelectControl,
  numberControl,
  selectControl,
  switchControl,
} from "../controls";
import { type Bindings, setup, style } from "./binding";
import {
  axesBindings,
  dataLabelsBindings,
  gridBindings,
  xAxisBindings,
  yAxisBindings,
} from "./cartesian";
import {
  backgroundBindings,
  borderWeightControl,
  chartHeaderBindings,
  orientationControl,
  textContrastControl,
  titleBindings,
} from "./style";

const { type: _type, format: _format, ...labelBindings } = dataLabelsBindings;

export const waterfallBindings: Bindings<WaterfallOptions> = {
  setup: {
    drillDown: setup("hierarchyToggle", switchControl()),
    defaultDrillDownLevel: setup("defaultDimension", fieldSelectControl()),
    optionalMetrics: setup("metricSelectorToggle", switchControl()),
    metricSliders: setup("metricSliderToggle", switchControl()),
    totals: setup(
      "totalsType",
      selectControl<(typeof waterfallTotals)[number]>({
        none: "なし",
        at_end: "終了時",
      }),
    ),
    startingValue: setup("startingValue", numberControl()),
    interactions: {
      crossFilter: setup("applyFilter", switchControl()),
    },
  },
  style: {
    title: titleBindings,
    orientation: style("orientation", orientationControl()),
    barCount: style("rows", numberControl()),
    dataLabels: {
      ...labelBindings,
      contrast: style("labelsContrastHint", textContrastControl()),
      position: style(
        "dataLabelPosition",
        selectControl<(typeof insideOutside)[number]>({
          outside: "外部",
          inside: "内部",
        }),
      ),
    },
    increase: {
      fill: style("wfPositiveColorFill", colorControl()),
      stroke: style("wfPositiveColorStroke", colorControl()),
      strokeWeight: style("wfPositiveColorStrokeWeight", borderWeightControl()),
    },
    decrease: {
      fill: style("wfNegativeColorFill", colorControl()),
      stroke: style("wfNegativeColorStroke", colorControl()),
      strokeWeight: style("wfNegativeColorStrokeWeight", borderWeightControl()),
    },
    axes: { show: axesBindings.show, lineColor: axesBindings.lineColor },
    yAxis: yAxisBindings("left"),
    xAxis: xAxisBindings,
    grid: gridBindings,
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};
