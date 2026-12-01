import type { z } from "zod";
import {
  type alignments,
  type borderStyles,
  borderWeights,
  type chartHeaderVisibilities,
  type decimalPrecisions,
  fontFamilies,
  fontSizes,
  type missingDataDisplays,
  opacities,
  type orientations,
  type rowEnds,
  type textAlignments,
  type textContrasts,
  type titlePositions,
} from "@/domain/chart/choices";
import type {
  backgroundSchema,
  chartHeaderSchema,
  titleSchema,
} from "@/domain/chart/style";
import {
  colorControl,
  iconChoiceControl,
  iconMenuControl,
  numberControl,
  numberSelectControl,
  pressControl,
  radioControl,
  selectControl,
  switchControl,
  textControl,
} from "../controls";
import { type Bindings, style } from "./binding";

// Controls and bindings of the style blocks that many kinds of chart share.

export function fontFamilyControl() {
  return selectControl(
    Object.fromEntries(fontFamilies.map((font) => [font, font])) as Record<
      (typeof fontFamilies)[number],
      string
    >,
  );
}

export function fontSizeControl() {
  return numberSelectControl(fontSizes, (size) => `${size}px`);
}

export function borderWeightControl() {
  return numberSelectControl(borderWeights, (weight) =>
    weight === 0 ? "なし" : String(weight),
  );
}

export function borderStyleControl() {
  return selectControl<(typeof borderStyles)[number]>({
    solid: "実線",
    dashed: "破線",
    dotted: "点線",
    double: "二重線",
  });
}

export function alignmentControl() {
  return iconChoiceControl<(typeof alignments)[number]>({
    left: "format_align_left",
    center: "format_align_center",
    right: "format_align_right",
    auto: "text_analysis",
  });
}

export function textAlignmentControl() {
  return iconChoiceControl<(typeof textAlignments)[number]>({
    left: "format_align_left",
    center: "format_align_center",
    right: "format_align_right",
  });
}

export function decimalPrecisionControl() {
  return selectControl<(typeof decimalPrecisions)[number]>({
    auto: "auto",
    0: "0",
    1: "1",
    2: "2",
    3: "3",
    4: "4",
    5: "5",
    6: "6",
    7: "7",
    8: "8",
  });
}

export function textContrastControl() {
  return selectControl<(typeof textContrasts)[number]>({
    none: "なし",
    low: "低",
    medium: "中",
    high: "高",
  });
}

// The editor's icons are named the other way round from what they select.
export function orientationControl() {
  return iconChoiceControl<(typeof orientations)[number]>({
    vertical: "orientation_horizontal",
    horizontal: "orientation_vertical",
  });
}

export function rowEndControl() {
  return radioControl<(typeof rowEnds)[number]>({
    top: "false",
    bottom: "true",
  });
}

export function missingDataControl() {
  return selectControl<(typeof missingDataDisplays)[number]>({
    no_data: "「データなし」と表示する",
    zero: "「0」と表示する",
    dash: "「-」と表示する",
    null: "「null」と表示する",
    blank: "「 」（空白）を表示",
  });
}

export const titleBindings: Bindings<z.infer<typeof titleSchema>> = {
  show: style("chartTitleShowTitle", switchControl()),
  generateText: style("chartTitleAutoGenerateText", pressControl()),
  text: style("chartTitleText", textControl()),
  fontFamily: style("chartTitleFontFamily", fontFamilyControl()),
  fontSize: style("chartTitleFontSize", fontSizeControl()),
  fontColor: style("chartTitleColor", colorControl()),
  bold: style("chartTitleBold", pressControl()),
  italic: style("chartTitleItalic", pressControl()),
  underline: style("chartTitleUnderline", pressControl()),
  position: style(
    "chartTitlePosition",
    iconMenuControl<(typeof titlePositions)[number]>({
      top: "legend_top",
      bottom: "legend_bottom",
    }),
  ),
  alignment: style(
    "chartTitleTextAlignment",
    iconMenuControl<(typeof textAlignments)[number]>({
      left: "format_align_left",
      center: "format_align_center",
      right: "format_align_right",
    }),
  ),
};

export const backgroundBindings: Bindings<z.infer<typeof backgroundSchema>> = {
  color: style("background", colorControl()),
  opacity: style(
    "opacity",
    numberSelectControl(opacities, (opacity) => `${opacity}%`),
  ),
  borderColor: style("borderColor", colorControl()),
  borderRadius: style("borderRadius", numberControl()),
  borderWeight: style("borderWeight", borderWeightControl()),
  borderStyle: style("borderStyle", borderStyleControl()),
  shadow: style("boxShadow", switchControl()),
};

export const chartHeaderBindings: Bindings<z.infer<typeof chartHeaderSchema>> =
  {
    visibility: style(
      "componentHeaderPosition",
      selectControl<(typeof chartHeaderVisibilities)[number]>({
        hidden: "表示しない",
        always: "常に表示",
        on_hover: "カーソルを合わせて表示",
      }),
    ),
    fontColor: style("componentHeaderColor", colorControl()),
  };
