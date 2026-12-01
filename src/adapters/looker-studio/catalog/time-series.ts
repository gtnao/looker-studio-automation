import type { missingDataLines } from "@/domain/chart/choices";
import type { TimeSeriesOptions } from "@/domain/chart/time-series";
import {
  fieldSelectControl,
  numberControl,
  selectControl,
  switchControl,
} from "../controls";
import { type Bindings, setup, style } from "./binding";
import {
  axesBindings,
  gridBindings,
  leftYAxisBindings,
  legendBindings,
  seriesBindings,
  xAxisBindings,
  xAxisRangeControl,
  zoomActionControl,
} from "./cartesian";
import {
  backgroundBindings,
  chartHeaderBindings,
  titleBindings,
} from "./style";

export const timeSeriesBindings: Bindings<TimeSeriesOptions> = {
  setup: {
    drillDown: setup("hierarchyToggle", switchControl()),
    defaultDrillDownLevel: setup("defaultDimension", fieldSelectControl()),
    optionalMetrics: setup("metricSelectorToggle", switchControl()),
    metricSliders: setup("metricSliderToggle", switchControl()),
    interactions: {
      crossFilter: setup("applyFilter", switchControl()),
      zoom: setup("enableZoom", switchControl()),
    },
  },
  style: {
    title: titleBindings,
    series: seriesBindings,
    missingData: style(
      "missingDataDisplayType",
      selectControl<(typeof missingDataLines)[number]>({
        zero: "ゼロとして扱う",
        break: "線を途切れさせる",
        interpolate: "線形補間",
      }),
    ),
    smooth: style("smoothCurve", switchControl()),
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
