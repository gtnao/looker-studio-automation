import { z } from "zod";
import { areaSchema } from "./chart/area";
import { barSchema } from "./chart/bar";
import {
  dimensionScorecardSchema,
  metricScorecardSchema,
} from "./chart/scorecard";
import { tableSchema } from "./chart/table";
import { timeSeriesSchema } from "./chart/time-series";

export type Dashboard = z.infer<typeof dashboardSchema>;

export type Page = z.infer<typeof pageSchema>;

export type Component = z.infer<typeof componentSchema>;

export const componentSchema = z.discriminatedUnion("type", [
  tableSchema,
  metricScorecardSchema,
  dimensionScorecardSchema,
  barSchema,
  timeSeriesSchema,
  areaSchema,
]);

const pageSchema = z.strictObject({
  components: z.array(componentSchema),
});

export const dashboardSchema = z.strictObject({
  pages: z.array(pageSchema).min(1),
});
