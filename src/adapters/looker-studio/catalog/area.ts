import type { AreaOptions } from "@/domain/chart/area";
import {
  type areaColorings,
  type rowEnds,
  seriesCounts,
} from "@/domain/chart/choices";
import {
  colorControl,
  fieldSelectControl,
  numberControl,
  numberSelectControl,
  pressControl,
  radioControl,
  switchControl,
} from "../controls";
import { type Bindings, setup, style } from "./binding";
import {
  axesBindings,
  dataLabelsBindings,
  gridBindings,
  leftYAxisBindings,
  legendBindings,
  xAxisBindings,
  xAxisRangeControl,
  zoomActionControl,
} from "./cartesian";
import {
  backgroundBindings,
  chartHeaderBindings,
  titleBindings,
} from "./style";

const {
  type: _type,
  format: _format,
  ...pointLabelBindings
} = dataLabelsBindings;

export const areaBindings: Bindings<AreaOptions> = {
  setup: {
    drillDown: setup("hierarchyToggle", switchControl()),
    defaultDrillDownLevel: setup("defaultDimension", fieldSelectControl()),
    optionalMetrics: setup("metricSelectorToggle", switchControl()),
    metricSliders: setup("metricSliderToggle", switchControl()),
    series: {
      from: setup(
        "breakdownTopOrBottom",
        radioControl<(typeof rowEnds)[number]>({
          top: "false",
          bottom: "true",
        }),
      ),
      showAll: setup("breakdownMaxRows", pressControl()),
      count: setup("breakdownRowsToDisplay", numberSelectControl(seriesCounts)),
      groupOthers: setup("includeBreakdownOthers", switchControl()),
    },
    interactions: {
      crossFilter: setup("applyFilter", switchControl()),
      zoom: setup("enableZoom", switchControl()),
    },
  },
  style: {
    title: titleBindings,
    cumulative: style("showCumulative", switchControl()),
    showPoints: style("showPoints", switchControl()),
    dataLabels: pointLabelBindings,
    coloring: {
      by: style(
        "coordinatedColoring",
        radioControl<(typeof areaColorings)[number]>({
          position: "position",
          dimension_value: "content",
        }),
      ),
      othersColor: style("othersColor", colorControl()),
    },
    axes: {
      ...axesBindings,
      xRange: style("hAxisBoundOptions", xAxisRangeControl()),
    },
    yAxis: leftYAxisBindings,
    xAxis: {
      ...xAxisBindings,
      tickInterval: style("hAxisTick", numberControl()),
    },
    grid: gridBindings,
    legend: legendBindings,
    zoomBy: style("zoomActionType", zoomActionControl()),
    zoomXAxisOnly: style("zoomPanXAxisOnly", switchControl()),
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};
