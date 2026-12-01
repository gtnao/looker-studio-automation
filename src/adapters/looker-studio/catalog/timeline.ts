import {
  type barColorings,
  fontSizes,
  rowLimits,
  timelineCornerRadii,
} from "@/domain/chart/choices";
import type { TimelineOptions } from "@/domain/chart/timeline";
import {
  colorControl,
  numberControl,
  numberOrAutoSelectControl,
  numberSelectControl,
  pressControl,
  radioControl,
  switchControl,
} from "../controls";
import { type Bindings, setup, style } from "./binding";
import { gridBindings } from "./cartesian";
import {
  backgroundBindings,
  chartHeaderBindings,
  fontFamilyControl,
  missingDataControl,
  titleBindings,
} from "./style";

const {
  background: _background,
  borderColor: _borderColor,
  ...lineBindings
} = gridBindings;

export const timelineBindings: Bindings<TimelineOptions> = {
  setup: {
    rowLimit: setup("row", numberSelectControl(rowLimits)),
    interactions: {
      crossFilter: setup("applyFilter", switchControl()),
    },
  },
  style: {
    title: titleBindings,
    coloring: {
      by: style(
        "coordinatedColoring",
        radioControl<(typeof barColorings)[number]>({
          single: "single",
          position: "position",
          dimension_value: "content",
        }),
      ),
    },
    missingData: style("missingDataDisplayType", missingDataControl()),
    bars: {
      showLabels: style("showBarLabels", switchControl()),
      labelFontFamily: style("barLabelFont", fontFamilyControl()),
      labelFontSize: style("barLabelFontSize", automaticFontSizeControl()),
      cornerRadius: style(
        "cornerRadius",
        numberOrAutoSelectControl(timelineCornerRadii, String, "自動"),
      ),
    },
    groupByRowLabel: style("groupByRowLabel", switchControl()),
    rowLabels: {
      fontFamily: style("rowLabelFont", fontFamilyControl()),
      fontSize: style("rowLabelFontSize", automaticFontSizeControl()),
      fontColor: style("rowLabelFontColor", colorControl()),
      bold: style("rowLabelBold", pressControl()),
      italic: style("rowLabelItalic", pressControl()),
    },
    chartBackground: style("chartBackgroundColor", colorControl()),
    alternateRowColors: style(
      "chartBackgroundColorAlternating",
      switchControl(),
    ),
    axes: {
      show: style("showAxis", switchControl()),
      lineColor: style("axisLineColor", colorControl()),
      showYLine: style("showLeftYAxisLine", switchControl()),
      showXLine: style("showHAxisLine", switchControl()),
    },
    xAxisLabels: {
      fontFamily: style("hAxisLabelsFont", fontFamilyControl()),
      fontSize: style("hAxisLabelsFontSize", numberControl()),
      fontColor: style("hAxisLabelsColor", colorControl()),
      bold: style("hAxisLabelsBold", pressControl()),
      italic: style("hAxisLabelsItalic", pressControl()),
    },
    grid: lineBindings,
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};

function automaticFontSizeControl() {
  return numberOrAutoSelectControl(fontSizes, (size) => `${size}px`, "自動");
}
