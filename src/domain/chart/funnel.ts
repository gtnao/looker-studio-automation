import { z } from "zod";
import { componentBaseSchema } from "./base";
import { dataLabelsSchema } from "./cartesian";
import {
  barColorings,
  funnelLabelFormats,
  funnelLabelPositions,
  funnelPercentBases,
  funnelShapes,
} from "./choices";
import { chartFamilies } from "./kind";
import { options } from "./options";
import { sortSchema } from "./sort";
import {
  backgroundSchema,
  chartHeaderSchema,
  colorSchema,
  titleSchema,
} from "./style";

export type Funnel = z.infer<typeof funnelSchema>;

export type FunnelOptions = Pick<Funnel, "setup" | "style">;

const setupSchema = options({
  interactions: options({
    crossFilter: z.boolean(),
  }),
});

const styleSchema = options({
  title: titleSchema,
  shape: z.enum(funnelShapes),
  relativeHeights: z.boolean(),
  dataLabels: dataLabelsSchema
    .omit({
      type: true,
      format: true,
      compactNumbers: true,
      decimalPrecision: true,
    })
    .extend({
      showDimension: z.boolean().optional(),
      showMetric: z.boolean().optional(),
      format: z.enum(funnelLabelFormats).optional(),
      percentOf: z.enum(funnelPercentBases).optional(),
      position: z.enum(funnelLabelPositions).optional(),
    }),
  coloring: options({
    by: z.enum(barColorings),
    color: colorSchema,
    barBorderColor: colorSchema,
  }),
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const funnelSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.funnel),
  dataSource: z.string().min(1),
  dimension: z.string().min(1),
  metric: z.string().min(1),
  dateRangeDimension: z.string().min(1).optional(),
  sort: sortSchema.optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
