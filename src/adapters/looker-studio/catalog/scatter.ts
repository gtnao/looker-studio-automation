import {
  bubbleOpacities,
  type scatterTrendlineTypes,
} from "@/domain/chart/choices";
import type { ScatterOptions } from "@/domain/chart/scatter";
import {
  colorControl,
  customSelectControl,
  fieldSelectControl,
  numberControl,
  numberSelectControl,
  pressControl,
  selectControl,
  switchControl,
} from "../controls";
import { type Bindings, setup, style } from "./binding";
import {
  axesBindings,
  gridBindings,
  legendBindings,
  referenceBandBindings,
  referenceLineBindings,
  xAxisBindings,
  yAxisBindings,
  zoomActionControl,
} from "./cartesian";
import {
  backgroundBindings,
  chartHeaderBindings,
  titleBindings,
} from "./style";

const { alignBothToZero: _alignBothToZero, ...scatterAxesBindings } =
  axesBindings;

export const scatterBindings: Bindings<ScatterOptions> = {
  setup: {
    drillDown: setup("hierarchyToggle", switchControl()),
    defaultDrillDownLevel: setup("defaultDimension", fieldSelectControl()),
    metricSliders: setup("metricSliderToggle", switchControl()),
    bubbles: {
      showAll: setup("maxRows", pressControl()),
      count: setup("rowsToDisplay", numberControl()),
    },
    interactions: {
      crossFilter: setup("applyFilter", switchControl()),
      zoom: setup("enableZoom", switchControl()),
    },
  },
  style: {
    title: titleBindings,
    showDataLabels: style("showDataLabel", switchControl()),
    maxBubbleSize: style("maxPointSize", numberControl()),
    bubbleOpacity: style(
      "bubbleOpacity",
      numberSelectControl(bubbleOpacities, (opacity) => `${opacity}%`),
    ),
    colorBy: style("colorByField", colorByControl()),
    bubbleColor: style("multiColor", colorControl()),
    trendline: style(
      "trendlineType",
      selectControl<(typeof scatterTrendlineTypes)[number]>({
        none: "なし",
        linear: "線形",
        exponential: "指数",
        polynomial: "多項式",
      }),
    ),
    axes: scatterAxesBindings,
    yAxis: yAxisBindings("left"),
    xAxis: {
      ...xAxisBindings,
      min: style("hAxisViewWindowMin", numberControl()),
      max: style("hAxisViewWindowMax", numberControl()),
      tickInterval: style("hAxisTick", numberControl()),
      logScale: style("hAxisLogScale", switchControl()),
    },
    grid: gridBindings,
    legend: legendBindings,
    referenceLines: referenceLineBindings,
    referenceBands: referenceBandBindings,
    zoomBy: style("zoomActionType", zoomActionControl()),
    zoomXAxisOnly: style("zoomPanXAxisOnly", switchControl()),
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};

// The options are the chart's dimensions, after one that stands for none.
function colorByControl() {
  return customSelectControl<string>({
    parse: (label) => (label === noColorBy ? "none" : label),
    matches: (value, label) =>
      value === "none" ? label === noColorBy : value === label,
  });
}

const noColorBy = "なし";
