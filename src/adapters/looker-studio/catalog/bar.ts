import type { BarOptions } from "@/domain/chart/bar";
import { type barColorings, seriesCounts } from "@/domain/chart/choices";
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
  yAxisBindings,
  zoomActionControl,
} from "./cartesian";
import {
  backgroundBindings,
  chartHeaderBindings,
  orientationControl,
  rowEndControl,
  titleBindings,
} from "./style";

export const barBindings: Bindings<BarOptions> = {
  setup: {
    drillDown: setup("hierarchyToggle", switchControl()),
    defaultDrillDownLevel: setup("defaultDimension", fieldSelectControl()),
    optionalMetrics: setup("metricSelectorToggle", switchControl()),
    metricSliders: setup("metricSliderToggle", switchControl()),
    bars: {
      from: setup("topOrBottom", rowEndControl()),
      showAll: setup("maxRows", pressControl()),
      count: setup("rowsToDisplay", numberControl()),
      groupOthers: setup("includeTotalOthers", switchControl()),
    },
    series: {
      from: setup("breakdownTopOrBottom", rowEndControl()),
      showAll: setup("breakdownMaxRows", pressControl()),
      count: setup("breakdownRowsToDisplay", numberSelectControl(seriesCounts)),
      groupOthers: setup("includeBreakdownOthers", switchControl()),
    },
    interactions: {
      crossFilter: setup("applyFilter", switchControl()),
      changeSorting: setup("enableSorting", switchControl()),
      zoom: setup("enableZoom", switchControl()),
    },
  },
  style: {
    title: titleBindings,
    orientation: style("orientation", orientationControl()),
    barWidth: style("groupBarWidth", numberControl()),
    stacked: style("showStack", switchControl()),
    percentStacked: style("show100Stack", switchControl()),
    showTotal: style("showTotal", switchControl()),
    dataLabels: dataLabelsBindings,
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
      othersColor: style("othersColor", colorControl()),
    },
    axes: axesBindings,
    yAxis: yAxisBindings("left"),
    xAxis: xAxisBindings,
    grid: gridBindings,
    legend: legendBindings,
    referenceLines: referenceLineBindings,
    referenceBands: referenceBandBindings,
    zoomBy: style("zoomActionType", zoomActionControl()),
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};
