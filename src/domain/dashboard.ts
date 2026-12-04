import { z } from "zod";
import { areaSchema } from "./chart/area";
import { barSchema } from "./chart/bar";
import { bulletSchema } from "./chart/bullet";
import { themes } from "./chart/choices";
import { comboSchema } from "./chart/combo";
import {
  checkboxSchema,
  dateRangeControlSchema,
  dimensionControlSchema,
  listControlSchema,
  searchControlSchema,
  sliderSchema,
} from "./chart/control";
import { funnelSchema } from "./chart/funnel";
import { gaugeSchema } from "./chart/gauge";
import { geoChartSchema } from "./chart/geo-chart";
import { googleMapSchema } from "./chart/google-map";
import { histogramSchema } from "./chart/histogram";
import { imageSchema } from "./chart/image";
import { pieSchema } from "./chart/pie";
import { pivotTableSchema } from "./chart/pivot-table";
import { sankeySchema } from "./chart/sankey";
import { scatterSchema } from "./chart/scatter";
import {
  dimensionScorecardSchema,
  metricScorecardSchema,
} from "./chart/scorecard";
import { shapeSchema } from "./chart/shape";
import { colorSchema } from "./chart/style";
import { tableSchema } from "./chart/table";
import { textSchema } from "./chart/text";
import { timeSeriesSchema } from "./chart/time-series";
import { timelineSchema } from "./chart/timeline";
import { treemapSchema } from "./chart/treemap";
import { waterfallSchema } from "./chart/waterfall";
import { dataSourceSchema } from "./data-source";
import { filterSchema } from "./filter";
import { canvasSchema, viewModeSchema } from "./layout";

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
  pieSchema,
  comboSchema,
  scatterSchema,
  bulletSchema,
  gaugeSchema,
  funnelSchema,
  waterfallSchema,
  histogramSchema,
  treemapSchema,
  sankeySchema,
  timelineSchema,
  pivotTableSchema,
  geoChartSchema,
  googleMapSchema,
  listControlSchema,
  searchControlSchema,
  sliderSchema,
  checkboxSchema,
  dateRangeControlSchema,
  dimensionControlSchema,
  textSchema,
  shapeSchema,
  imageSchema,
]);

const pageSchema = z.strictObject({
  // The name the page has in the report's list of pages.
  name: z.string().min(1).optional(),
  // The color behind the page's components.
  backgroundColor: colorSchema.optional(),
  // The page's own size, where it is not the report's.
  canvas: canvasSchema.optional(),
  components: z.array(componentSchema),
  // Components the editor moves and arranges as one, each group a list of
  // their ids.
  groups: z.array(z.array(z.string().min(1)).min(2)).optional(),
});

export const dashboardSchema = z
  .strictObject({
    // The name the report goes by. Left out, the report keeps its name.
    title: z.string().min(1).optional(),
    // One of the editor's ready-made themes. It is set before anything is
    // placed, so what the charts are given after it stands.
    theme: z.enum(themes).optional(),
    canvas: canvasSchema.optional(),
    viewMode: viewModeSchema.optional(),
    // The data sources the report is given before anything is placed. One
    // the report already holds, by its name, is not added again.
    dataSources: z.array(dataSourceSchema).optional(),
    filters: z.array(filterSchema).optional(),
    // The color each value of a dimension is drawn in, wherever a chart
    // colors by the values of a dimension.
    valueColors: z.record(z.string().min(1), colorSchema).optional(),
    pages: z.array(pageSchema).min(1),
  })
  .superRefine((dashboard, context) => {
    const sources = (dashboard.dataSources ?? []).map((source) => source.name);
    for (const [index, name] of sources.entries()) {
      if (sources.indexOf(name) !== index) {
        context.addIssue({
          code: "custom",
          path: ["dataSources", index, "name"],
          message: `Two data sources are named ${name}`,
        });
      }
    }
    const names = (dashboard.filters ?? []).map((filter) => filter.name);
    for (const [index, name] of names.entries()) {
      if (names.indexOf(name) !== index) {
        context.addIssue({
          code: "custom",
          path: ["filters", index, "name"],
          message: `Two filters are named ${name}`,
        });
      }
    }
    for (const [pageIndex, page] of dashboard.pages.entries()) {
      const ids = page.components.map((component) => component.id);
      const grouped = (page.groups ?? []).flat();
      for (const [groupIndex, group] of (page.groups ?? []).entries()) {
        for (const [position, id] of group.entries()) {
          if (!ids.includes(id)) {
            context.addIssue({
              code: "custom",
              path: ["pages", pageIndex, "groups", groupIndex, position],
              message: `The page has no component ${id}`,
            });
          } else if (grouped.indexOf(id) !== grouped.lastIndexOf(id)) {
            context.addIssue({
              code: "custom",
              path: ["pages", pageIndex, "groups", groupIndex, position],
              message: `Component ${id} is grouped twice`,
            });
          }
        }
      }
      for (const [index, component] of page.components.entries()) {
        const used = "filters" in component ? (component.filters ?? []) : [];
        for (const [position, name] of used.entries()) {
          if (!names.includes(name)) {
            context.addIssue({
              code: "custom",
              path: [
                "pages",
                pageIndex,
                "components",
                index,
                "filters",
                position,
              ],
              message: `No filter is named ${name}`,
            });
          }
        }
      }
    }
  });
