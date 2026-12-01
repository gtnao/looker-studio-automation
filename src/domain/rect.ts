import { z } from "zod";

export type Rect = z.infer<typeof rectSchema>;

// The editor snaps a component's size up to this grid, so a rect off the grid
// cannot be reproduced: the component comes out larger than declared.
export const gridSize = 50;

export const rectSchema = z.strictObject({
  x: z.int().min(0).multipleOf(gridSize),
  y: z.int().min(0).multipleOf(gridSize),
  width: z.int().min(gridSize).multipleOf(gridSize),
  height: z.int().min(gridSize).multipleOf(gridSize),
});
