import { z } from "zod";
import { componentBaseSchema } from "./base";
import { chartFamilies } from "./kind";
import { options } from "./options";
import {
  backgroundSchema,
  chartHeaderSchema,
  colorSchema,
  fontFamilySchema,
  titleSchema,
} from "./style";

export type GeoChart = z.infer<typeof geoChartSchema>;

export type GeoChartOptions = Pick<GeoChart, "setup" | "style">;

const setupSchema = options({
  drillDown: z.boolean(),
  defaultDrillDownLevel: z.string().min(1),
  optionalMetrics: z.boolean(),
  metricSliders: z.boolean(),
  // The part of the world the map shows, by the name the editor lists it
  // under: the world, a continent, a subcontinent or a country.
  zoomArea: z.string().min(1),
  interactions: options({
    crossFilter: z.boolean(),
  }),
});

const styleSchema = options({
  title: titleSchema,
  colors: options({
    max: colorSchema,
    mid: colorSchema,
    min: colorSchema,
    noData: colorSchema,
  }),
  fontFamily: fontFamilySchema,
  showLegend: z.boolean(),
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const geoChartSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.geo_chart),
  dataSource: z.string().min(1),
  // A field the data source holds as a place: a country, a region, a city.
  dimension: z.string().min(1),
  // The levels a viewer drills through, the dimension first. They take effect
  // once setup.drillDown is on.
  drillDownDimensions: z.array(z.string().min(1)).min(2).optional(),
  metric: z.string().min(1),
  // The metrics a viewer may swap in. They take effect once
  // setup.optionalMetrics is on.
  optionalMetrics: z.array(z.string().min(1)).min(1).optional(),
  dateRangeDimension: z.string().min(1).optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
