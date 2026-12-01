import type { BulletOptions } from "@/domain/chart/bullet";
import { colorControl, numberControl, switchControl } from "../controls";
import { type Bindings, setup, style } from "./binding";
import {
  backgroundBindings,
  chartHeaderBindings,
  decimalPrecisionControl,
  fontFamilyControl,
  titleBindings,
} from "./style";

export const bulletBindings: Bindings<BulletOptions> = {
  setup: {
    optionalMetrics: setup("metricSelectorToggle", switchControl()),
    ranges: {
      first: setup("range1", numberControl()),
      second: setup("range2", numberControl()),
      third: setup("range3", numberControl()),
    },
    showTarget: setup("showTarget", switchControl()),
    target: setup("target", numberControl()),
  },
  style: {
    title: titleBindings,
    barColor: style("barColor", colorControl()),
    rangeColor: style("rangeColor", colorControl()),
    axis: {
      show: style("showAxis", switchControl()),
      fontColor: style("fontColor", colorControl()),
      fontFamily: style("fontFamily", fontFamilyControl()),
      compactNumbers: style("compactNumbers", switchControl()),
      decimalPrecision: style("decimalPrecision", decimalPrecisionControl()),
    },
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};
