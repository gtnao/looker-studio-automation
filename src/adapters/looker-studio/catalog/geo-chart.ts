import type { GeoChartOptions } from "@/domain/chart/geo-chart";
import { colorControl, fieldSelectControl, switchControl } from "../controls";
import { type Bindings, setup, style } from "./binding";
import {
  backgroundBindings,
  chartHeaderBindings,
  fontFamilyControl,
  titleBindings,
} from "./style";

export const geoChartBindings: Bindings<GeoChartOptions> = {
  setup: {
    drillDown: setup("hierarchyToggle", switchControl()),
    defaultDrillDownLevel: setup("defaultDimension", fieldSelectControl()),
    optionalMetrics: setup("metricSelectorToggle", switchControl()),
    metricSliders: setup("metricSliderToggle", switchControl()),
    interactions: {
      crossFilter: setup("applyFilter", switchControl()),
    },
  },
  style: {
    title: titleBindings,
    colors: {
      max: style("maxColor", colorControl()),
      mid: style("midColor", colorControl()),
      min: style("minColor", colorControl()),
      noData: style("datalessColor", colorControl()),
    },
    fontFamily: style("fontFamily", fontFamilyControl()),
    showLegend: style("showLegend", switchControl()),
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};
