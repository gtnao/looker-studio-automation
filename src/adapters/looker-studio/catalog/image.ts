import type { ImageOptions } from "@/domain/chart/image";
import { textControl } from "../controls";
import { type Bindings, setup } from "./binding";
import { backgroundBindings } from "./style";

export const imageBindings: Bindings<ImageOptions> = {
  setup: { altText: setup("altText", textControl()) },
  style: backgroundBindings,
};

// The switch that holds a picture's rect to the picture's proportions.
export const keepProportionsCell = "preserveRatio";
