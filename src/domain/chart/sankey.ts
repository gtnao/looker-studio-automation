import { z } from "zod";
import { componentBaseSchema } from "./base";
import {
  barColorings,
  fontSizes,
  rowLimits,
  sankeyFilterEnds,
  sankeyIterations,
  sankeyLinkColors,
  sankeyNodePaddings,
  sankeyNodeThicknesses,
} from "./choices";
import { chartFamilies } from "./kind";
import { choice, options } from "./options";
import {
  backgroundSchema,
  chartHeaderSchema,
  colorSchema,
  fontFamilySchema,
  titleSchema,
} from "./style";

export type Sankey = z.infer<typeof sankeySchema>;

export type SankeyOptions = Pick<Sankey, "setup" | "style">;

const setupSchema = options({
  rowLimit: choice(rowLimits),
  interactions: options({
    crossFilter: z.boolean(),
    filterBy: z.enum(sankeyFilterEnds),
  }),
});

const styleSchema = options({
  title: titleSchema,
  coloring: options({
    by: z.enum(barColorings),
  }),
  labels: options({
    fontFamily: fontFamilySchema,
    fontSize: choice(fontSizes),
    fontColor: colorSchema,
    bold: z.boolean(),
  }),
  linkColor: z.enum(sankeyLinkColors),
  // How many passes the layout takes to untangle the links.
  iterations: choice(sankeyIterations),
  nodeThickness: choice(sankeyNodeThicknesses),
  nodePadding: choice(sankeyNodePaddings),
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const sankeySchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.sankey),
  dataSource: z.string().min(1),
  // Where a flow starts and where it ends: the editor's chart takes exactly
  // these two.
  dimensions: z.array(z.string().min(1)).length(2),
  weightMetric: z.string().min(1),
  dateRangeDimension: z.string().min(1).optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
