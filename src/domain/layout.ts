import { z } from "zod";
import { options } from "./chart/options";
import { gridSize } from "./grid";

export type Layout = z.infer<typeof layoutSchema>;

export const snapModes = ["smart_guides", "grid"] as const;

// How the editor lays components out on the canvas.
export const layoutSchema = options({
  canvasWidth: z.int().min(gridSize).multipleOf(gridSize),
  canvasHeight: z.int().min(gridSize).multipleOf(gridSize),
  snapTo: z.enum(snapModes),
  gridSize: z.int().min(1),
  gridPadding: z.int().min(0),
  gridOffsetX: z.int().min(0),
  gridOffsetY: z.int().min(0),
});

export type ViewMode = z.infer<typeof viewModeSchema>;

export const headerVisibilities = [
  "always",
  "auto_hide",
  "initially_hidden",
] as const;

export const navigationTypes = ["left", "tab", "top_left", "hidden"] as const;

export const displayModes = ["fit_to_width", "actual_size"] as const;

// How the report looks to someone viewing it.
export const viewModeSchema = options({
  header: z.enum(headerVisibilities),
  // Where the list of pages is.
  navigation: z.enum(navigationTypes),
  displayMode: z.enum(displayModes),
  margin: z.boolean(),
});

// The layout a plan is applied under. With the editor snapping to this grid, a
// rect drawn near its place lands on it exactly, whatever the zoom and whatever
// else is on the canvas to snap to.
export const placementLayout = {
  snapTo: "grid",
  gridSize,
  gridPadding: 0,
  gridOffsetX: 0,
  gridOffsetY: 0,
} as const satisfies Layout;

// The size of the canvas, where a definition names one. Left out, the canvas
// keeps the size the report has.
export const canvasSchema = z.strictObject({
  // The editor takes no canvas wider than this.
  width: z.int().min(gridSize).max(2000).multipleOf(gridSize),
  height: z.int().min(gridSize).multipleOf(gridSize),
});
