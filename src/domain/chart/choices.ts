// The values the editor offers for the options that take one of a list. Kept
// apart from the schemas: the script that runs in the editor reads these
// lists, and must not carry the schema library with them.

export const fontFamilies = [
  "Arial",
  "Boogaloo",
  "Bubblegum Sans",
  "Calibri",
  "Cambria",
  "Chewy",
  "Comic Sans MS",
  "Coming Soon",
  "Cormorant Unicase",
  "Corsiva",
  "Courier New",
  "Droid",
  "Droid Sans",
  "Eater",
  "Georgia",
  "Google Sans Flex",
  "Great Vibes",
  "Impact",
  "Indie Flower",
  "Lato",
  "Lora",
  "Montserrat",
  "Oleo Script",
  "Open Sans",
  "Orbitron",
  "Oswald",
  "Permanent Marker",
  "Quicksand",
  "Raleway",
  "Reenie Beanie",
  "Roboto",
  "Roboto Condensed",
  "Syncopate",
  "Tahoma",
  "Times New Roman",
  "Trebuchet",
  "Ubuntu",
  "Ubuntu Mono",
  "Verdana",
] as const;

export const fontSizes = [
  8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 30, 32, 36, 40, 44, 48, 60, 72, 84,
  96,
] as const;

export const borderWeights = [0, 1, 2, 3, 4, 5] as const;

export const borderStyles = ["solid", "dashed", "dotted", "double"] as const;

export const opacities = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;

export const alignments = ["left", "center", "right", "auto"] as const;

export const chartHeaderVisibilities = [
  "hidden",
  "always",
  "on_hover",
] as const;

export const rowsPerPageChoices = [
  1, 5, 10, 20, 25, 50, 100, 250, 500, 1000, 2500, 5000, 7500, 10000, 25000,
  50000,
] as const;

export const tooltipPositions = [
  "left",
  "right",
  "top",
  "bottom",
  "top_left",
  "top_right",
  "bottom_left",
  "bottom_right",
] as const;

export const missingDataDisplays = [
  "no_data",
  "zero",
  "dash",
  "null",
  "blank",
] as const;

export const metricColumnTypes = ["number", "heatmap", "bar"] as const;

export const decimalPrecisions = [
  "auto",
  "0",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
] as const;

export const titlePositions = ["top", "bottom"] as const;

export const textAlignments = ["left", "center", "right"] as const;

export const sortDirections = ["descending", "ascending"] as const;

export const comparisonTypes = ["period", "value", "metric", "none"] as const;

export const progressVisuals = ["bar", "circle", "none"] as const;

export const scorecardFontSizes = [
  8, 9, 10, 12, 14, 18, 24, 28, 30, 36, 48, 60, 72, 96,
] as const;

export const scorecardPaddings = [
  0, 4, 5, 8, 10, 16, 24, 32, 36, 48, 72, 96,
] as const;

export const scorecardLineHeights = [...scorecardPaddings, 128] as const;

export const orientations = ["vertical", "horizontal"] as const;

export const rowEnds = ["top", "bottom"] as const;

export const seriesCounts = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
] as const;

export const barColorings = ["single", "position", "dimension_value"] as const;

export const dataLabelTypes = ["metric_value", "stack_total"] as const;

export const dataLabelFormats = ["number", "percent"] as const;

export const gridLineStyles = [
  "dashed",
  "dotted",
  "fine_dotted",
  "solid",
  "dash_dot",
  "long_dash",
  "long_dash_dot",
] as const;

export const legendPositions = ["right", "bottom", "top"] as const;

export const zoomActions = ["drag", "scroll"] as const;

export const seriesTypes = ["line", "bars"] as const;

export const lineWeights = [0, 1, 2, 3, 4, 5] as const;

export const trendlineTypes = [
  "none",
  "linear",
  "exponential",
  "polynomial",
  "moving_average",
] as const;

export const xAxisRanges = ["auto", "date_range", "data"] as const;

export const areaColorings = ["position", "dimension_value"] as const;

// What a line does where its data has a gap.
export const missingDataLines = ["zero", "break", "interpolate"] as const;

export const sliceLabels = ["none", "percent", "label", "value"] as const;

export const textContrasts = ["none", "low", "medium", "high"] as const;

export const axisSides = ["left", "right"] as const;

export const dataLabelPositions = ["top", "bottom"] as const;

// Where along a bar its label sits: at the far end, at the base, or midway.
export const barLabelPositions = ["end", "start", "center"] as const;

export const bubbleOpacities = [
  10, 20, 30, 40, 50, 60, 70, 80, 90, 100,
] as const;

export const scatterTrendlineTypes = [
  "none",
  "linear",
  "exponential",
  "polynomial",
] as const;

export const funnelShapes = ["smooth", "stepped", "inverted"] as const;

export const funnelLabelFormats = [
  "number",
  "percent",
  "number_and_percent",
] as const;

// What a funnel's percentages are shares of.
export const funnelPercentBases = ["largest", "previous"] as const;

export const funnelLabelPositions = ["outside", "auto"] as const;

export const waterfallTotals = ["none", "at_end"] as const;

export const insideOutside = ["outside", "inside"] as const;

export const histogramMissingData = [
  "exclude",
  "no_data",
  "dash",
  "null",
  "blank",
] as const;

export const binLabelFormats = [
  "interval",
  "integers",
  "hyphen",
  "relational",
] as const;

export const treemapLevels = [1, 2, 3, 4, 5] as const;

export const treemapColorSources = ["metric", "dimension"] as const;

export const treemapColorings = ["single", "gradient"] as const;

export const treemapLabels = [
  "none",
  "dimension",
  "dimension_and_value",
  "dimension_and_percent",
] as const;

export const rowLimits = [
  5, 10, 20, 25, 50, 100, 250, 500, 1000, 2500, 5000,
] as const;

// Which end of a link a viewer's click on it filters by.
export const sankeyFilterEnds = ["source", "target", "both"] as const;

export const sankeyLinkColors = [
  "default",
  "source",
  "target",
  "gradient",
] as const;

export const sankeyIterations = [0, 16, 32, 38, 44, 50, 56, 62] as const;

export const sankeyNodeThicknesses = [
  5, 10, 15, 20, 25, 30, 35, 40, 45, 50,
] as const;

export const sankeyNodePaddings = [10, 20, 30, 40, 50, 60] as const;

export const timelineCornerRadii = [
  0, 1, 2, 3, 4, 5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100,
] as const;

export const barScalings = ["zero", "minimum"] as const;

export const mapTypes = ["roadmap", "satellite"] as const;

export const mapStyles = ["theme", "silver", "standard", "dark"] as const;

export const mapLegendPositions = [
  "none",
  "bottom",
  "top",
  "left",
  "right",
] as const;

export const mapLegendLines = [1, 2, 3, 4, 5] as const;

export const heatmapAggregations = ["sum", "average"] as const;

export const lineMapVertexLimits = [100000, 1000000] as const;

export const referenceLineTypes = ["constant", "metric"] as const;

export const referenceLineCalculations = [
  "average",
  "median",
  "percentile",
  "minimum",
  "maximum",
  "total",
] as const;

export const controlPaddings = [
  0, 4, 5, 8, 10, 16, 24, 32, 36, 48, 72, 96,
] as const;

export const controlValueCounts = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20, 25, 30, 40, 50, 75, 100, 200, 500,
  1000, 5000, 10000, 25000, 50000,
] as const;

export const controlDecimalPrecisions = ["auto", "0", "1", "2", "3"] as const;

export const searchTypes = [
  "equals",
  "contains",
  "starts_with",
  "regexp",
  "in",
] as const;

export const controlLabelPositions = ["top", "left", "hidden"] as const;

export const checkboxLabelPositions = ["right", "top", "hidden"] as const;

export const sliderModes = [
  "range",
  "single_value",
  "locked_minimum",
  "locked_maximum",
] as const;

export const dateControlFontSizes = [
  10, 12, 14, 18, 24, 30, 36, 48, 60, 72, 96,
] as const;

export const paragraphAlignments = [
  "left",
  "center",
  "right",
  "justify",
] as const;

// The report's ready-made themes, in the order the editor lists them.
export const themes = [
  "default",
  "edge",
  "constellation",
  "groovy",
  "insight",
  "ocean",
  "harvest",
  "eucalyptus",
  "pop",
  "fog",
  "lagoon",
  "executive",
  "forest",
  "royal",
  "sienna",
  "material",
  "muted",
  "simple",
  "simple_dark",
] as const;
