import { z } from "zod";
import { componentBaseSchema } from "./base";
import { chartFamilies } from "./kind";
import { options } from "./options";
import { backgroundSchema } from "./style";

export type ImageOptions = Pick<z.infer<typeof imageSchema>, "setup" | "style">;

// A picture on the page, taken from an address the viewers' browsers can
// reach. It fills its rect: the editor holds a picture to its own proportions
// only by resizing the rect.
export const imageSchema = componentBaseSchema
  .pick({ id: true, rect: true, reportLevel: true })
  .extend({
    type: z.enum(chartFamilies.image),
    url: z.url(),
    setup: options({ altText: z.string() }).optional(),
    style: backgroundSchema.optional(),
  });
