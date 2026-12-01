import type { z } from "zod";
import type {
  axesSchema,
  axisTextSchema,
  dataLabelsSchema,
  gridSchema,
  legendSchema,
  xAxisSchema,
  yAxisSchema,
} from "@/domain/chart/cartesian";
import {
  type dataLabelFormats,
  type dataLabelTypes,
  fontSizes,
  type gridLineStyles,
  type legendPositions,
  type textAlignments,
} from "@/domain/chart/choices";
import {
  colorControl,
  numberControl,
  numberOrAutoSelectControl,
  pressControl,
  selectControl,
  switchControl,
} from "../controls";
import { type Bindings, style } from "./binding";
import { decimalPrecisionControl, fontFamilyControl } from "./style";

// The bindings of the style blocks of the charts drawn on a pair of axes.

export const axesBindings: Bindings<z.infer<typeof axesSchema>> = {
  show: style("showAxis", switchControl()),
  lineColor: style("axisLineColor", colorControl()),
  reverseY: style("reverseYAxisDirection", switchControl()),
  reverseX: style("reverseXAxisDirection", switchControl()),
  alignBothToZero: style("alignBothAxesToZero", switchControl()),
};

export const leftYAxisBindings: Bindings<z.infer<typeof yAxisSchema>> = {
  showTitle: style("showLeftYAxisTitle", switchControl()),
  title: axisTextBindings("leftYAxisTitle"),
  showLabels: style("showLeftYAxisLabels", switchControl()),
  labels: axisTextBindings("leftYAxisLabels"),
  labelRotation: style("leftYAxisLabelsRotation", numberControl()),
  showLine: style("showLeftYAxisLine", switchControl()),
  min: style("leftYAxisViewWindowMin", numberControl()),
  max: style("leftYAxisViewWindowMax", numberControl()),
  tickInterval: style("leftYAxisTick", numberControl()),
  logScale: style("leftYAxisLogScale", switchControl()),
};

export const xAxisBindings: Bindings<z.infer<typeof xAxisSchema>> = {
  showTitle: style("showHAxisTitle", switchControl()),
  title: axisTextBindings("hAxisTitle"),
  showLabels: style("showHAxisLabels", switchControl()),
  labels: axisTextBindings("hAxisLabels"),
  labelRotation: style("hAxisLabelsRotation", numberControl()),
  showLine: style("showHAxisLine", switchControl()),
};

export const gridBindings: Bindings<z.infer<typeof gridSchema>> = {
  background: style("chartbg", colorControl()),
  borderColor: style("chartb", colorControl()),
  showXLines: style("showHGridLine", switchControl()),
  xLineStyle: style("hGridLineStyle", gridLineStyleControl()),
  xLineColor: style("hGridLineColor", colorControl()),
  showYLines: style("showLeftVGridLine", switchControl()),
  yLineStyle: style("leftVGridLineStyle", gridLineStyleControl()),
  yLineColor: style("leftVGridLineColor", colorControl()),
};

export const legendBindings: Bindings<z.infer<typeof legendSchema>> = {
  show: style("showLegend", switchControl()),
  position: style(
    "legend",
    selectControl<(typeof legendPositions)[number]>({
      right: "右揃え",
      bottom: "下揃え",
      top: "上揃え",
    }),
  ),
  alignment: style(
    "legendAlignment",
    selectControl<(typeof textAlignments)[number]>({
      left: "左揃え",
      center: "中央揃え",
      right: "右揃え",
    }),
  ),
  alignToGrid: style("legendGridAlignment", switchControl()),
  maxLines: style("legendMaxLines", numberControl()),
  fontFamily: style("legendFontFamily", fontFamilyControl()),
  fontSize: style(
    "legendFontSize",
    numberOrAutoSelectControl(fontSizes, pixels, "自動"),
  ),
  fontColor: style("legendColor", colorControl()),
};

export const dataLabelsBindings: Bindings<z.infer<typeof dataLabelsSchema>> = {
  show: style("showDataLabel", switchControl()),
  type: style(
    "dataLabelType",
    selectControl<(typeof dataLabelTypes)[number]>({
      metric_value: "指標値",
      stack_total: "積み上げ",
    }),
  ),
  format: style(
    "dataLabelStyle",
    selectControl<(typeof dataLabelFormats)[number]>({
      number: "数値",
      percent: "割合",
    }),
  ),
  compactNumbers: style("compactNumbers", switchControl()),
  decimalPrecision: style("decimalPrecision", decimalPrecisionControl()),
  fontFamily: style("labelsFontFamily", fontFamilyControl()),
  fontSize: style(
    "labelsFontSize",
    numberOrAutoSelectControl(fontSizes, pixels, "（自動）"),
  ),
  fontColor: style("labelsFontColor", colorControl()),
  bold: style("labelsBoldFormatting", pressControl()),
  italic: style("labelsItalicFormatting", pressControl()),
  backgroundColor: style("labelsBackgroundColor", colorControl()),
};

// The fields of an axis's title or labels share a key, with what each one
// sets after it.
function axisTextBindings(
  key: string,
): Bindings<z.infer<typeof axisTextSchema>> {
  return {
    fontFamily: style(`${key}Font`, fontFamilyControl()),
    fontSize: style(`${key}FontSize`, numberControl()),
    fontColor: style(`${key}Color`, colorControl()),
    bold: style(`${key}Bold`, pressControl()),
    italic: style(`${key}Italic`, pressControl()),
  };
}

function gridLineStyleControl() {
  return selectControl<(typeof gridLineStyles)[number]>({
    dashed: "破線",
    dotted: "点線",
    fine_dotted: "細かな点線",
    solid: "実線",
    dash_dot: "一点鎖線",
    long_dash: "長い破線",
    long_dash_dot: "長い一点鎖線",
  });
}

function pixels(value: number): string {
  return `${value}px`;
}
