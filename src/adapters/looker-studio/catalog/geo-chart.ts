import type { GeoChartOptions } from "@/domain/chart/geo-chart";
import {
  type Control,
  colorControl,
  fieldSelectControl,
  switchControl,
} from "../controls";
import { pickField } from "../fields";
import { type Bindings, setup, style } from "./binding";
import {
  backgroundBindings,
  chartHeaderBindings,
  fontFamilyControl,
  titleBindings,
} from "./style";

// The area is a chip that opens the picker fields are chosen in, with the
// areas in place of fields.
function areaControl(): Control<string> {
  const chip = (cell: HTMLElement) => {
    const button = cell.querySelector<HTMLElement>("[role=button]");
    if (button == null) {
      throw new Error("The area field has no chip");
    }
    return button;
  };
  return {
    read: (cell) => chip(cell).ariaLabel ?? undefined,
    set: (cell, value) => pickField(chip(cell), value),
  };
}

export const geoChartBindings: Bindings<GeoChartOptions> = {
  setup: {
    drillDown: setup("hierarchyToggle", switchControl()),
    defaultDrillDownLevel: setup("defaultDimension", fieldSelectControl()),
    optionalMetrics: setup("metricSelectorToggle", switchControl()),
    metricSliders: setup("metricSliderToggle", switchControl()),
    zoomArea: setup("visibleArea", areaControl()),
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
