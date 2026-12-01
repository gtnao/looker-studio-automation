import { z } from "zod";
import {
  borderStyles,
  borderWeights,
  chartHeaderVisibilities,
  fontFamilies,
  fontSizes,
  opacities,
} from "./choices";
import { choice, options } from "./options";

export const fontFamilySchema = z.enum(fontFamilies);

export const fontSizeSchema = choice(fontSizes);

export const colorSchema = z.union([
  z.string().regex(/^#[0-9a-f]{6}$/),
  z.literal("transparent"),
]);

export const titleSchema = options({
  show: z.boolean(),
  text: z.string(),
  fontFamily: fontFamilySchema,
  fontSize: fontSizeSchema,
  fontColor: colorSchema,
});

export const backgroundSchema = options({
  color: colorSchema,
  opacity: choice(opacities),
  borderColor: colorSchema,
  borderRadius: z.int().min(0).max(100),
  borderWeight: choice(borderWeights),
  borderStyle: z.enum(borderStyles),
  shadow: z.boolean(),
});

export const chartHeaderSchema = options({
  visibility: z.enum(chartHeaderVisibilities),
  fontColor: colorSchema,
});
