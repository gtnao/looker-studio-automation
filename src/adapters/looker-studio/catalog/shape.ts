import type { ShapeOptions } from "@/domain/chart/shape";
import type { Bindings } from "./binding";
import { backgroundBindings } from "./style";

const { borderRadius: _borderRadius, ...shapeStyle } = backgroundBindings;

export const shapeBindings: Bindings<ShapeOptions> = { style: shapeStyle };
