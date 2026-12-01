import { z } from "zod";
import { tableSchema } from "./chart/table";

export type Dashboard = z.infer<typeof dashboardSchema>;

export type Page = z.infer<typeof pageSchema>;

export type Component = z.infer<typeof componentSchema>;

const componentSchema = z.discriminatedUnion("type", [tableSchema]);

const pageSchema = z.strictObject({
  components: z.array(componentSchema),
});

export const dashboardSchema = z.strictObject({
  pages: z.array(pageSchema).min(1),
});
