import { z } from "zod";
import { gridSize } from "./grid";

export type Rect = z.infer<typeof rectSchema>;

export const rectSchema = z.strictObject({
  x: z.int().min(0).multipleOf(gridSize),
  y: z.int().min(0).multipleOf(gridSize),
  width: z.int().min(gridSize).multipleOf(gridSize),
  height: z.int().min(gridSize).multipleOf(gridSize),
});
