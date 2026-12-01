import {
  controlPaddings,
  type fontFamilies,
  type paragraphAlignments,
} from "@/domain/chart/choices";
import type { TextOptions } from "@/domain/chart/text";
import {
  colorControl,
  colorOf,
  iconMenuControl,
  numberSelectControl,
  pressControl,
} from "../controls";
import { enteredNumberControl, onWholeText } from "../text";
import { type Bindings, style } from "./binding";
import { backgroundBindings, fontFamilyControl } from "./style";

const pixels = (value: number) => `${value}px`;

const boldWeight = 600;

export const textBindings: Bindings<TextOptions> = {
  style: {
    fontColor: style(
      "foreColor",
      onWholeText(colorControl(), (letters) => colorOf(letters.color) ?? ""),
    ),
    fontSize: style(
      "fontSize",
      onWholeText(enteredNumberControl(), (letters) =>
        Number.parseFloat(letters.fontSize),
      ),
    ),
    fontFamily: style(
      "fontName",
      onWholeText(
        fontFamilyControl(),
        (letters) =>
          // The first of the families asked for, without its quotes.
          letters.fontFamily
            .split(",")[0]
            ?.trim()
            .replaceAll('"', "") as (typeof fontFamilies)[number],
      ),
    ),
    bold: style(
      "bold",
      onWholeText(
        pressControl(),
        (letters) => Number(letters.fontWeight) >= boldWeight,
      ),
    ),
    italic: style(
      "italic",
      onWholeText(pressControl(), (letters) => letters.fontStyle === "italic"),
    ),
    underline: style(
      "underline",
      onWholeText(pressControl(), (_letters, underlined) => underlined),
    ),
    alignment: style(
      "textAlignment",
      onWholeText(
        iconMenuControl<(typeof paragraphAlignments)[number]>({
          left: "format_align_left",
          center: "format_align_center",
          right: "format_align_right",
          justify: "format_align_justify",
        }),
        (letters) =>
          letters.textAlign === "start"
            ? "left"
            : (letters.textAlign as (typeof paragraphAlignments)[number]),
      ),
    ),
    padding: {
      left: style("paddingLeft", numberSelectControl(controlPaddings, pixels)),
      right: style(
        "paddingRight",
        numberSelectControl(controlPaddings, pixels),
      ),
      top: style("paddingTop", numberSelectControl(controlPaddings, pixels)),
    },
    background: backgroundBindings,
  },
};
