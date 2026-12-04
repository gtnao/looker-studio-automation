import type { z } from "zod";
import type {
  axesSchema,
  axisTextSchema,
  dataLabelsSchema,
  gridSchema,
  legendSchema,
  referenceBandsSchema,
  referenceLinesSchema,
  seriesSchema,
  xAxisSchema,
  yAxisSchema,
} from "@/domain/chart/cartesian";
import {
  type axisSides,
  type dataLabelFormats,
  type dataLabelTypes,
  fontSizes,
  type gridLineStyles,
  type legendPositions,
  lineWeights,
  opacities,
  type referenceLineCalculations,
  type referenceLineTypes,
  type seriesTypes,
  type textAlignments,
  type trendlineTypes,
  type xAxisRanges,
  type zoomActions,
} from "@/domain/chart/choices";
import {
  type Control,
  colorControl,
  numberControl,
  numberOrAutoSelectControl,
  numberSelectControl,
  pressControl,
  radioControl,
  selectControl,
  switchControl,
  textControl,
} from "../controls";
import { added, type Bindings, style } from "./binding";
import { decimalPrecisionControl, fontFamilyControl } from "./style";

// The bindings of the style blocks of the charts drawn on a pair of axes.

type ReferenceLine = z.infer<typeof referenceLinesSchema>[number];

type ReferenceBand = z.infer<typeof referenceBandsSchema>[number];

export const axesBindings: Bindings<z.infer<typeof axesSchema>> = {
  show: style("showAxis", switchControl()),
  lineColor: style("axisLineColor", colorControl()),
  reverseY: style("reverseYAxisDirection", switchControl()),
  reverseX: style("reverseXAxisDirection", switchControl()),
  alignBothToZero: style("alignBothAxesToZero", switchControl()),
};

// The fields of the left and the right Y axis share their keys, but for the
// side.
export function yAxisBindings(
  side: "left" | "right",
): Bindings<z.infer<typeof yAxisSchema>> {
  const Side = side === "left" ? "Left" : "Right";
  return {
    showTitle: style(`show${Side}YAxisTitle`, switchControl()),
    title: axisTextBindings(`${side}YAxisTitle`),
    showLabels: style(`show${Side}YAxisLabels`, switchControl()),
    labels: axisTextBindings(`${side}YAxisLabels`),
    labelRotation: style(`${side}YAxisLabelsRotation`, numberControl()),
    showLine: style(`show${Side}YAxisLine`, switchControl()),
    min: style(`${side}YAxisViewWindowMin`, numberControl()),
    max: style(`${side}YAxisViewWindowMax`, numberControl()),
    tickInterval: style(`${side}YAxisTick`, numberControl()),
    logScale: style(`${side}YAxisLogScale`, switchControl()),
  };
}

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
  xLineStyle: style("hGridLineStyle", lineStyleControl()),
  xLineColor: style("hGridLineColor", colorControl()),
  showYLines: style("showLeftVGridLine", switchControl()),
  yLineStyle: style("leftVGridLineStyle", lineStyleControl()),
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

// The bindings of the series at a position, counted from 1: the editor ends
// each of a series's keys with its position.
export function seriesBindings(
  position: number,
): Bindings<z.infer<typeof seriesSchema>> {
  const key = (name: string) => `series${name}${position}`;
  return {
    type: style(
      key("Type"),
      radioControl<(typeof seriesTypes)[number]>({
        line: "line",
        bars: "bars",
      }),
    ),
    color: style(key("Color"), colorControl()),
    lineWeight: style(
      key("LineWeight"),
      numberOrAutoSelectControl(lineWeights, lineWeightLabel, "自動"),
    ),
    lineStyle: style(key("LineStyle"), lineStyleControl()),
    gradient: style(key("LineGradient"), switchControl()),
    cumulative: style(key("Cumulative"), switchControl()),
    showPoints: style(key("ShowPoints"), switchControl()),
    stepped: style(key("Stepped"), switchControl()),
    axis: style(key("AxisIndex"), seriesAxisControl()),
    dataLabels: {
      show: style(key("ShowDataLabel"), switchControl()),
      compactNumbers: style(key("CompactNumbers"), switchControl()),
      decimalPrecision: style(
        key("DecimalPrecision"),
        decimalPrecisionControl(),
      ),
      fontFamily: style(key("LabelsFontFamily"), fontFamilyControl()),
      fontSize: style(
        key("LabelsFontSize"),
        numberOrAutoSelectControl(fontSizes, pixels, "（自動）"),
      ),
      fontColor: style(key("LabelsFontColor"), colorControl()),
      bold: style(key("LabelsBoldFormatting"), pressControl()),
      italic: style(key("LabelsItalicFormatting"), pressControl()),
      backgroundColor: style(key("LabelsBackgroundColor"), colorControl()),
    },
    trendline: {
      type: style(
        key("TrendlineType"),
        selectControl<(typeof trendlineTypes)[number]>({
          none: "なし",
          linear: "線形",
          exponential: "指数",
          polynomial: "多項式",
          moving_average: "移動平均",
        }),
      ),
      weight: style(
        key("TrendlineWeight"),
        numberSelectControl(lineWeights, lineWeightLabel),
      ),
      style: style(key("TrendlineStyle"), lineStyleControl()),
      color: style(key("TrendlineColor"), colorControl()),
      period: style(key("TrendlineWindowSize"), numberControl()),
    },
  };
}

export function xAxisRangeControl() {
  return selectControl<(typeof xAxisRanges)[number]>({
    auto: "（自動）",
    date_range: "期間による範囲",
    data: "データによる範囲",
  });
}

export function zoomActionControl() {
  return radioControl<(typeof zoomActions)[number]>({ drag: "1", scroll: "2" });
}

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

const referenceLabelBindings = (kind: "Line" | "Band", position: number) => {
  const add = `reference${kind}Add`;
  return {
    showLabel: added(
      add,
      style(`reference${kind}ShowLabel${position}`, switchControl()),
    ),
    label: added(add, style(`reference${kind}Label${position}`, textControl())),
    showValueInLabel: added(
      add,
      style(`reference${kind}ShowValueInLabel${position}`, switchControl()),
    ),
  };
};

const axisSideControl = () =>
  selectControl<(typeof axisSides)[number]>({
    left: "左 Y 軸",
    right: "右 Y 軸",
  });

export const referenceLineBindings = (
  position: number,
): Bindings<ReferenceLine> => {
  const line = <Value>(key: string, control: Control<Value>) =>
    added("referenceLineAdd", style(`referenceLine${key}${position}`, control));
  return {
    ...referenceLabelBindings("Line", position),
    type: line(
      "Type",
      selectControl<(typeof referenceLineTypes)[number]>({
        constant: "定数値",
        metric: "指標",
      }),
    ),
    axis: line("Axis", axisSideControl()),
    value: line("NumberValue", numberControl()),
    calculation: line(
      "Calculation",
      selectControl<(typeof referenceLineCalculations)[number]>({
        average: "平均",
        median: "中央値",
        percentile: "パーセンタイル",
        minimum: "最小",
        maximum: "最大",
        total: "合計",
      }),
    ),
    weight: line("Weight", numberSelectControl(lineWeights, lineWeightLabel)),
    style: line("Style", lineStyleControl()),
    color: line("Color", colorControl()),
  };
};

export const referenceBandBindings = (
  position: number,
): Bindings<ReferenceBand> => {
  const band = <Value>(key: string, control: Control<Value>) =>
    added("referenceBandAdd", style(`${key}${position}`, control));
  return {
    ...referenceLabelBindings("Band", position),
    axis: band("referenceBandAxis", axisSideControl()),
    from: band("referenceLineNumberValueBandStart", numberControl()),
    to: band("referenceLineNumberValueBandEnd", numberControl()),
    lineWeight: band(
      "referenceBandLineWeight",
      numberSelectControl(lineWeights, lineWeightLabel),
    ),
    lineStyle: band("referenceBandLineStyle", lineStyleControl()),
    lineColor: band("referenceBandLineColor", colorControl()),
    fillColor: band("referenceBandFillColor", colorControl()),
    opacity: band(
      "referenceBandOpacity",
      numberSelectControl(opacities, (opacity) => `${opacity}%`),
    ),
  };
};

export function lineStyleControl() {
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

function lineWeightLabel(weight: number): string {
  return weight === 0 ? "なし" : String(weight);
}

function pixels(value: number): string {
  return `${value}px`;
}

// The side a series is measured on, which the editor offers as two buttons.
export function seriesAxisControl() {
  return radioControl<(typeof axisSides)[number]>({ left: "0", right: "1" });
}
