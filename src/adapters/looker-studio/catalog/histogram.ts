import type {
  binLabelFormats,
  dataLabelPositions,
  histogramMissingData,
  sortDirections,
} from "@/domain/chart/choices";
import type { HistogramOptions } from "@/domain/chart/histogram";
import {
  colorControl,
  numberControl,
  pressControl,
  radioControl,
  selectControl,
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
} from "./cartesian";
import {
  backgroundBindings,
  chartHeaderBindings,
  orientationControl,
  titleBindings,
} from "./style";

const { type: _type, format: _format, ...labelBindings } = dataLabelsBindings;

const { alignBothToZero: _alignBothToZero, ...histogramAxesBindings } =
  axesBindings;

export const histogramBindings: Bindings<HistogramOptions> = {
  setup: {
    automaticBins: setup("autoBin", pressControl()),
    binCount: setup("row", numberControl()),
    sortDirection: setup(
      "sortDir",
      radioControl<(typeof sortDirections)[number]>({
        descending: "1",
        ascending: "0",
      }),
    ),
    interactions: {
      crossFilter: setup("applyFilter", switchControl()),
    },
  },
  style: {
    title: titleBindings,
    orientation: style("orientation", orientationControl()),
    barWidth: style("groupBarWidth", numberControl()),
    missingData: style(
      "missingDataDisplayType",
      selectControl<(typeof histogramMissingData)[number]>({
        exclude: "行を除外する",
        no_data: "「データなし」と表示する",
        dash: "「-」と表示する",
        null: "「null」と表示する",
        blank: "「 」（空白）を表示",
      }),
    ),
    dataLabels: {
      ...labelBindings,
      position: style(
        "dataLabelPosition",
        selectControl<(typeof dataLabelPositions)[number]>({
          top: "上",
          bottom: "下",
        }),
      ),
    },
    barColor: style("multiColor", colorControl()),
    barBorderColor: style("barBorderColor", colorControl()),
    axes: histogramAxesBindings,
    yAxis: yAxisBindings("left"),
    xAxis: {
      ...xAxisBindings,
      binLabels: style(
        "bucketedFieldLabelType",
        selectControl<(typeof binLabelFormats)[number]>({
          interval: "区間「[x, y)」",
          integers: "整数「x～y」",
          hyphen: "ハイフン「x - y」",
          relational: "関係演算子「>= x かつ < y」",
        }),
      ),
    },
    grid: gridBindings,
    legend: legendBindings,
    referenceLines: referenceLineBindings,
    referenceBands: referenceBandBindings,
    background: backgroundBindings,
    chartHeader: chartHeaderBindings,
  },
};
