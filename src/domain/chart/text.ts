import { z } from "zod";
import { componentBaseSchema } from "./base";
import { controlPaddings, paragraphAlignments } from "./choices";
import { chartFamilies } from "./kind";
import { choice, options } from "./options";
import { backgroundSchema, colorSchema, fontFamilySchema } from "./style";

export type TextOptions = Pick<z.infer<typeof textSchema>, "style">;

// Text written on the page: a heading, a note. The options of the letters
// apply to the whole of the text.
export const textSchema = componentBaseSchema
  .pick({ id: true, rect: true, reportLevel: true })
  .extend({
    type: z.enum(chartFamilies.text),
    text: z.string().min(1),
    style: options({
      fontColor: colorSchema,
      fontSize: z.int().min(1),
      fontFamily: fontFamilySchema,
      bold: z.boolean(),
      italic: z.boolean(),
      underline: z.boolean(),
      alignment: z.enum(paragraphAlignments),
      padding: options({
        left: choice(controlPaddings),
        right: choice(controlPaddings),
        top: choice(controlPaddings),
      }),
      background: backgroundSchema,
    }).optional(),
  });
