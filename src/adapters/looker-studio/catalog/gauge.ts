import { scorecardFontSizes } from "@/domain/chart/choices";
import type { GaugeOptions } from "@/domain/chart/gauge";
import {
  colorControl,
  numberControl,
  numberOrAutoSelectControl,
  switchControl,
} from "../controls";
import { type Bindings, setup, style } from "./binding";
import {
  backgroundBindings,
  chartHeaderBindings,
  decimalPrecisionControl,
  missingDataControl,
  titleBindings,
} from "./style";

export const gaugeBindings: Bindings<GaugeOptions> = {
  setup: {
    optionalMetrics: setup("metricSelectorToggle", switchControl()),
    showTarget: setup("showTarget", switchControl()),
    target: setup("target", numberControl()),
  },
  style: {
    title: titleBindings,
    compactNumbers: style("compactNumbers", switchControl()),
    decimalPrecision: style("decimalPrecision", decimalPrecisionControl()),
    barColor: style("barColor", colorControl()),
    rangeColor: style("rangeColor", colorControl()),
    axis: {
      show: style("showAxis", switchControl()),
      min: style("axisMin", numberControl()),
      max: style("axisMax", numberControl()),
    },
    missingData: style("missingDataDisplayType", missingDataControl()),
    labels: {
      fontColor: style("fontColor", colorControl()),
      fontSize: style(
        "fontSize",
        numberOrAutoSelectControl(
          scorecardFontSizes,
          (size) => `${size}px`,
          "自動",
        ),
      ),
      showMetricName: style("showMetric", switchControl()),
      showMetricValue: style("showMetricValue", switchControl()),
    },
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};
