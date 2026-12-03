import {
  type comparisonTypes,
  type missingDataLines,
  type progressVisuals,
  scorecardFontSizes,
  scorecardLineHeights,
  scorecardPaddings,
} from "@/domain/chart/choices";
import type { ScorecardOptions } from "@/domain/chart/scorecard";
import {
  colorControl,
  numberControl,
  numberOrAutoSelectControl,
  numberSelectControl,
  selectControl,
  switchControl,
  textControl,
} from "../controls";
import { type Bindings, setup, style } from "./binding";
import {
  backgroundBindings,
  chartHeaderBindings,
  decimalPrecisionControl,
  missingDataControl,
  textAlignmentControl,
  titleBindings,
} from "./style";

export const scorecardBindings: Bindings<ScorecardOptions> = {
  setup: {
    optionalMetrics: setup("metricSelectorToggle", switchControl()),
    comparison: {
      type: setup(
        "targetType",
        selectControl<(typeof comparisonTypes)[number]>({
          period: "期間",
          value: "値",
          metric: "指標",
          none: "なし",
        }),
      ),
      value: setup("targetValue", numberControl()),
      showProgress: setup("showProgress", switchControl()),
      progressStart: setup("progressMin", numberControl()),
    },
  },
  style: {
    title: titleBindings,
    compactNumbers: style("primaryCompactNumbers", switchControl()),
    decimalPrecision: style(
      "primaryDecimalPrecision",
      decimalPrecisionControl(),
    ),
    missingData: style("missingDataDisplayType", missingDataControl()),
    labels: {
      fontSize: style(
        "fontSize",
        numberOrAutoSelectControl(scorecardFontSizes, pixels, "自動"),
      ),
      fontColor: style("fontColor", colorControl()),
      secondaryFontColor: style("secondaryFontColor", colorControl()),
      hideFieldName: style("hideMetric", switchControl()),
      metricAlignment: style("metricAlignment", textAlignmentControl()),
      textAlignment: style("textAlignment", textAlignmentControl()),
      comparisonAlignment: style("compareAlignment", textAlignmentControl()),
    },
    padding: {
      lineHeight: style(
        "lineHeight",
        numberOrAutoSelectControl(scorecardLineHeights, pixels, "auto"),
      ),
      left: style(
        "paddingLeft",
        numberSelectControl(scorecardPaddings, pixels),
      ),
      right: style(
        "paddingRight",
        numberSelectControl(scorecardPaddings, pixels),
      ),
      top: style("paddingTop", numberSelectControl(scorecardPaddings, pixels)),
    },
    progressVisual: style(
      "progressVizType",
      selectControl<(typeof progressVisuals)[number]>({
        bar: "棒グラフ",
        circle: "円",
        none: "なし",
      }),
    ),
    comparison: {
      positiveColor: style("positiveDeltaColor", colorControl()),
      negativeColor: style("negativeDeltaColor", colorControl()),
      compactNumbers: style("comparisonCompactNumbers", switchControl()),
      decimalPrecision: style(
        "comparisonDecimalPrecision",
        decimalPrecisionControl(),
      ),
      absoluteChange: style("absDeltaChange", switchControl()),
      hideLabel: style("hideCompare", switchControl()),
      label: style("compareLabel", textControl()),
    },
    sparkline: {
      color: style("sparklineColor", colorControl()),
      fill: style("sparklineFill", switchControl()),
      smooth: style("smoothCurve", switchControl()),
      missingData: style(
        "sparklineMissingDataDisplayType",
        selectControl<(typeof missingDataLines)[number]>({
          zero: "ゼロとして扱う",
          break: "線を途切れさせる",
          interpolate: "線形補間",
        }),
      ),
    },
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};

function pixels(value: number): string {
  return `${value}px`;
}
