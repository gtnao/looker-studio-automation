import {
  type checkboxLabelPositions,
  type controlDecimalPrecisions,
  type controlLabelPositions,
  controlPaddings,
  controlValueCounts,
  dateControlFontSizes,
  type searchTypes,
  type sliderModes,
} from "@/domain/chart/choices";
import type {
  CheckboxOptions,
  DateRangeControlOptions,
  DimensionControlOptions,
  ListControlOptions,
  SearchControlOptions,
  SliderOptions,
} from "@/domain/chart/control";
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
  fontFamilyControl,
  fontSizeControl,
} from "./style";

const pixels = (value: number) => `${value}px`;

const headerBindings = {
  fontColor: style("highlightFontColor", colorControl()),
  color: style("highlightColor", colorControl()),
  fontFamily: style("highlightFont", fontFamilyControl()),
};

const paddingBindings = {
  centerVertically: style("centerVertical", switchControl()),
  left: style("paddingLeft", numberSelectControl(controlPaddings, pixels)),
  right: style("paddingRight", numberSelectControl(controlPaddings, pixels)),
};

const defaultValue = setup("defaultControlValue", textControl());

const labelPositionControl = () =>
  selectControl<(typeof controlLabelPositions)[number]>({
    top: "上",
    left: "左揃え",
    hidden: "非表示",
  });

export const listControlBindings: Bindings<ListControlOptions> = {
  setup: {
    defaultValue,
    showMetricValue: setup("showMetricValue", switchControl()),
    compactNumbers: setup("compactNumbers", switchControl()),
    decimalPrecision: setup(
      "decimalPrecision",
      selectControl<(typeof controlDecimalPrecisions)[number]>({
        auto: "auto",
        0: "0",
        1: "1",
        2: "2",
        3: "3",
      }),
    ),
    valueCount: setup("showTopValues", numberSelectControl(controlValueCounts)),
  },
  style: {
    singleSelect: style("singleSelect", switchControl()),
    allowSelectAll: style("allowSelectAll", switchControl()),
    showSearch: style("showSearch", switchControl()),
    fontColor: style("fontColor", colorControl()),
    fontSize: style("fontSize", fontSizeControl()),
    itemFontSize: style("itemFontSize", fontSizeControl()),
    header: headerBindings,
    checkbox: {
      color: style("checkboxColor", colorControl()),
      borderColor: style("checkboxBorder", colorControl()),
      dividerColor: style("dividerColor", colorControl()),
    },
    padding: paddingBindings,
    background: backgroundBindings,
  },
};

export const searchControlBindings: Bindings<SearchControlOptions> = {
  setup: {
    searchType: setup(
      "searchType",
      selectControl<(typeof searchTypes)[number]>({
        equals: "次と等しい",
        contains: "次を含む",
        starts_with: "次で始まる",
        regexp: "正規表現",
        in: "次に含まれる",
      }),
    ),
    defaultValue,
  },
  style: {
    autoWidth: style("isAutoWidth", switchControl()),
    width: style("inputBoxWidth", numberControl()),
    labelPosition: style("labelPosition", labelPositionControl()),
    focusColor: style("inputBoxFocusColor", colorControl()),
    fontColor: style("fontColor", colorControl()),
    fontSize: style("fontSize", fontSizeControl()),
    background: backgroundBindings,
  },
};

export const sliderBindings: Bindings<SliderOptions> = {
  setup: { defaultValue },
  style: {
    labelPosition: style("labelPosition", labelPositionControl()),
    mode: style(
      "sliderMode",
      selectControl<(typeof sliderModes)[number]>({
        range: "Range",
        single_value: "Single value",
        locked_minimum: "Locked min",
        locked_maximum: "Locked max",
      }),
    ),
    min: style("minValue", numberControl()),
    max: style("maxValue", numberControl()),
    stepSize: style("sliderStepSize", numberControl()),
    showTicks: style("sliderShowTicks", switchControl()),
    tickInterval: style("sliderTickInterval", numberControl()),
    showTextBoxes: style("sliderShowTextBoxes", switchControl()),
    fontColor: style("fontColor", colorControl()),
    thumbColor: style("sliderThumbColor", colorControl()),
    trackFillColor: style("sliderTrackFillColor", colorControl()),
    trackBackgroundColor: style("sliderTrackBackgroundColor", colorControl()),
    background: backgroundBindings,
  },
};

export const checkboxBindings: Bindings<CheckboxOptions> = {
  setup: { defaultValue },
  style: {
    labelPosition: style(
      "labelPosition",
      selectControl<(typeof checkboxLabelPositions)[number]>({
        right: "右揃え",
        top: "上",
        hidden: "非表示",
      }),
    ),
    fontColor: style("fontColor", colorControl()),
    fontSize: style("fontSize", fontSizeControl()),
    checkboxColor: style("checkboxColor", colorControl()),
    borderColor: style("checkboxBorder", colorControl()),
    checkmarkColor: style("checkboxCheckmarkColor", colorControl()),
    background: backgroundBindings,
  },
};

export const dateRangeControlBindings: Bindings<DateRangeControlOptions> = {
  style: {
    fontColor: style("fontColor", colorControl()),
    fontSize: style(
      "fontSize",
      numberOrAutoSelectControl(dateControlFontSizes, pixels, "自動"),
    ),
    header: {
      fontColor: headerBindings.fontColor,
      color: headerBindings.color,
    },
    padding: paddingBindings,
    background: backgroundBindings,
  },
};

export const dimensionControlBindings: Bindings<DimensionControlOptions> = {
  style: {
    fontColor: style("fontColor", colorControl()),
    fontSize: style(
      "fontSize",
      numberSelectControl(dateControlFontSizes, pixels),
    ),
    header: headerBindings,
    padding: paddingBindings,
    background: backgroundBindings,
  },
};
