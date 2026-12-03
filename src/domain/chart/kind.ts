// The kinds of chart and control the editor's menus offer, grouped into
// families. The
// kinds of a family are one chart to the editor, started from different
// options, so they share their fields and their options.
export const chartFamilies = {
  table: ["table", "table_with_bars", "table_with_heatmap"],
  scorecard: ["scorecard", "compact_scorecard", "scorecard_with_dimension"],
  bar: [
    "column",
    "stacked_column",
    "percent_stacked_column",
    "bar",
    "stacked_bar",
    "percent_stacked_bar",
  ],
  time_series: ["time_series", "sparkline", "smoothed_time_series"],
  area: ["stacked_area", "percent_stacked_area", "area"],
  pie: ["pie", "donut"],
  combo: [
    "combo",
    "stacked_combo",
    "line",
    "smoothed_line",
    "boxplot",
    "candlestick",
  ],
  scatter: ["scatter", "bubble"],
  bullet: ["bullet"],
  gauge: ["gauge", "gauge_with_range"],
  funnel: ["funnel_smooth", "funnel_stepped", "funnel_inverted"],
  waterfall: ["waterfall"],
  histogram: ["histogram"],
  treemap: ["treemap"],
  sankey: ["sankey"],
  timeline: ["timeline"],
  pivot_table: [
    "pivot_table",
    "pivot_table_with_bars",
    "pivot_table_with_heatmap",
  ],
  geo_chart: ["geo_chart"],
  google_map: [
    "bubble_map",
    "filled_map",
    "heatmap_map",
    "line_map",
    "connection_map",
    "composite_map",
  ],
  // Controls. A control is placed, bound to data and styled as a chart is, so
  // it is a kind among them.
  list_control: ["dropdown_list", "fixed_list"],
  search_control: ["input_box", "advanced_filter"],
  slider: ["slider"],
  checkbox: ["checkbox"],
  date_range_control: ["date_range_control"],
  dimension_control: ["dimension_control"],
  // Text written on the page.
  text: ["text"],
  // Shapes drawn on the page, behind or around what it shows.
  shape: ["rectangle", "circle"],
  // A picture on the page.
  image: ["image"],
} as const;

export type ChartFamily = keyof typeof chartFamilies;

export type ChartKind = (typeof chartFamilies)[ChartFamily][number];

export function familyOf(kind: ChartKind): ChartFamily {
  const families = Object.keys(chartFamilies) as ChartFamily[];
  const family = families.find((candidate) =>
    (chartFamilies[candidate] as readonly ChartKind[]).includes(kind),
  );
  if (family == null) {
    throw new Error(`Chart kind ${kind} belongs to no family`);
  }
  return family;
}
