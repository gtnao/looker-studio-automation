import type { AreaOptions } from "@/domain/chart/area";
import { type areaColorings, seriesCounts } from "@/domain/chart/choices";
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
  legendBindings,
  referenceBandBindings,
  referenceLineBindings,
  xAxisBindings,
  xAxisRangeControl,
  yAxisBindings,
  zoomActionControl,
} from "./cartesian";
import {
  backgroundBindings,
  chartHeaderBindings,
  rowEndControl,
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
      from: setup("breakdownTopOrBottom", rowEndControl()),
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
    yAxis: yAxisBindings("left"),
    xAxis: {
      ...xAxisBindings,
      tickInterval: style("hAxisTick", numberControl()),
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
