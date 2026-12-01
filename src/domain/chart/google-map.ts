import { z } from "zod";
import { componentBaseSchema } from "./base";
import {
  borderWeights,
  decimalPrecisions,
  fontSizes,
  heatmapAggregations,
  lineMapVertexLimits,
  mapLegendLines,
  mapLegendPositions,
  mapStyles,
  mapTypes,
  opacities,
  textAlignments,
} from "./choices";
import { chartFamilies } from "./kind";
import { choice, options } from "./options";
import { sortSchema } from "./sort";
import {
  backgroundSchema,
  chartHeaderSchema,
  colorSchema,
  fontFamilySchema,
  titleSchema,
} from "./style";

export type GoogleMap = z.infer<typeof googleMapSchema>;

export type GoogleMapOptions = Pick<GoogleMap, "setup" | "style">;

const setupSchema = options({
  interactions: options({
    crossFilter: z.boolean(),
  }),
});

// What the base map shows of one kind of thing, and how much of it.
// While the map is drawn with vector graphics it is shown or not; otherwise
// it has a density from 0 to 3.
const densitySchema = options({
  show: z.boolean(),
  density: z.int().min(0).max(3),
});

// A share of the largest the editor allows: 0 to 1.
const shareSchema = z.number().min(0).max(1);

const legendSchema = options({
  position: z.enum(mapLegendPositions),
  alignment: z.enum(textAlignments),
  maxLines: choice(mapLegendLines),
  fontFamily: fontFamilySchema,
  fontSize: z.union([z.literal("auto"), choice(fontSizes)]),
  fontColor: colorSchema,
  showTitle: z.boolean(),
  compactNumbers: z.boolean(),
  decimalPrecision: z.enum(decimalPrecisions),
});

// Every kind of map takes the options of the base map, the controls and the
// legends, and of the layers, those of the layer it draws.
const styleSchema = options({
  title: titleSchema,
  vectorGraphics: z.boolean(),
  mapType: z.enum(mapTypes),
  mapStyle: z.enum(mapStyles),
  roads: densitySchema,
  landmarks: densitySchema,
  labels: densitySchema,
  bubbles: options({
    maxSize: shareSchema,
    opacity: choice(opacities),
    borderWeight: choice(borderWeights),
  }),
  areas: options({
    opacity: choice(opacities),
    borderWeight: choice(borderWeights),
    borderColor: colorSchema,
  }),
  heatmap: options({
    aggregation: z.enum(heatmapAggregations),
    radius: shareSchema,
    intensity: z.number().min(0).max(3),
    colorScaleMin: z.number(),
    colorScaleMax: z.number(),
    maxColor: colorSchema,
    midColor: colorSchema,
    minColor: colorSchema,
  }),
  lines: options({
    maxVertices: choice(lineMapVertexLimits),
    weight: shareSchema,
    opacity: choice(opacities),
    color: colorSchema,
  }),
  connections: options({
    weight: shareSchema,
    geodesic: z.boolean(),
  }),
  additionalLayer: options({
    threeDimensional: z.boolean(),
    heightMultiplier: z.number().positive(),
    maxBarRadius: shareSchema,
    opacity: choice(opacities),
    color: colorSchema,
  }),
  colors: options({
    max: colorSchema,
    mid: colorSchema,
    min: colorSchema,
    noData: colorSchema,
  }),
  controls: options({
    panAndZoom: z.boolean(),
    zoom: z.boolean(),
    streetView: z.boolean(),
    fullScreen: z.boolean(),
    mapType: z.boolean(),
    scale: z.boolean(),
    tiltAndRotation: z.boolean(),
  }),
  // One legend for each thing a layer varies: the size and the color of what
  // it draws, a heatmap's weight, a line's thickness, a bar's height.
  legends: options({
    size: legendSchema,
    color: legendSchema,
    weight: legendSchema,
    thickness: legendSchema,
    height: legendSchema,
  }),
  background: backgroundSchema,
  chartHeader: chartHeaderSchema,
});

export const googleMapSchema = componentBaseSchema.extend({
  type: z.enum(chartFamilies.google_map),
  dataSource: z.string().min(1),
  // A field the data source holds as a place. Every map but a connection map
  // has one.
  location: z.string().min(1).optional(),
  // The places a connection map joins with a line. Two fields are the two
  // ends of each line; one field is a row of places, joined in the order of
  // the sort.
  connectWith: z.array(z.string().min(1)).min(1).optional(),
  tooltip: z.string().min(1).optional(),
  mapColorDimension: z.string().min(1).optional(),
  sizeMetric: z.string().min(1).optional(),
  colorMetric: z.string().min(1).optional(),
  // The metric a composite map draws as bars.
  additionalMetric: z.string().min(1).optional(),
  dateRangeDimension: z.string().min(1).optional(),
  sort: sortSchema.optional(),
  setup: setupSchema.optional(),
  style: styleSchema.optional(),
});
