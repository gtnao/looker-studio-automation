import type {
  axisSides,
  dataLabelPositions,
  dataLabelTypes,
} from "@/domain/chart/choices";
import type { ComboOptions } from "@/domain/chart/combo";
import {
  colorControl,
  fieldSelectControl,
  numberControl,
  pressControl,
  radioControl,
  selectControl,
  switchControl,
} from "../controls";
import { type Bindings, setup, style } from "./binding";
import {
  axesBindings,
  gridBindings,
  legendBindings,
  lineStyleControl,
  referenceBandBindings,
  referenceLineBindings,
  seriesBindings,
  xAxisBindings,
  yAxisBindings,
  zoomActionControl,
} from "./cartesian";
import {
  backgroundBindings,
  chartHeaderBindings,
  rowEndControl,
  titleBindings,
} from "./style";

export const comboBindings: Bindings<ComboOptions> = {
  setup: {
    drillDown: setup("hierarchyToggle", switchControl()),
    defaultDrillDownLevel: setup("defaultDimension", fieldSelectControl()),
    optionalMetrics: setup("metricSelectorToggle", switchControl()),
    metricSliders: setup("metricSliderToggle", switchControl()),
    points: {
      from: setup("topOrBottom", rowEndControl()),
      showAll: setup("maxRows", pressControl()),
      count: setup("rowsToDisplay", numberControl()),
      groupOthers: setup("includeTotalOthers", switchControl()),
    },
    interactions: {
      crossFilter: setup("applyFilter", switchControl()),
      changeSorting: setup("enableSorting", switchControl()),
      zoom: setup("enableZoom", switchControl()),
    },
  },
  style: {
    title: titleBindings,
    series: (position) => ({
      ...seriesBindings(position),
      axis: style(`seriesAxisIndex${position}`, axisSideControl()),
      fillColor: style(`seriesFillColor${position}`, colorControl()),
    }),
    smooth: style("smoothCurve", switchControl()),
    stacked: style("showStack", switchControl()),
    stackAxis: style("stackAxisIndex", axisSideControl()),
    barWidth: style("groupBarWidth", numberControl()),
    barBorderColor: style("barBorderColor", colorControl()),
    othersColor: style("othersColor", colorControl()),
    dataLabelType: style(
      "dataLabelType",
      selectControl<(typeof dataLabelTypes)[number]>({
        metric_value: "指標値",
        stack_total: "積み上げ",
      }),
    ),
    dataLabelPosition: style(
      "dataLabelPosition",
      selectControl<(typeof dataLabelPositions)[number]>({
        top: "上",
        bottom: "下",
      }),
    ),
    axes: axesBindings,
    yAxis: yAxisBindings("left"),
    rightYAxis: yAxisBindings("right"),
    xAxis: xAxisBindings,
    grid: {
      ...gridBindings,
      showRightYLines: style("showRightVGridLine", switchControl()),
      rightYLineStyle: style("rightVGridLineStyle", lineStyleControl()),
      rightYLineColor: style("rightVGridLineColor", colorControl()),
    },
    legend: legendBindings,
    referenceLines: referenceLineBindings,
    referenceBands: referenceBandBindings,
    zoomBy: style("zoomActionType", zoomActionControl()),
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};

function axisSideControl() {
  return radioControl<(typeof axisSides)[number]>({ left: "0", right: "1" });
}
