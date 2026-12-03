import type { ChartKind } from "@/domain/chart/kind";

// Where each kind is in the editor's menus: a chart by the label it carries
// in the add chart menu, a control by the icon it carries in the add control
// menu.
export type MenuEntry =
  | string
  | { controlIcon: string }
  // A toolbar button that opens menus is followed through them by the icon
  // of the item to choose in each.
  | { toolbarIcon: string; menuIcons?: string[] };

export const chartMenuLabels: Record<ChartKind, MenuEntry> = {
  table: "表",
  table_with_bars: "棒付きデータ表",
  table_with_heatmap: "ヒートマップ付きデータ表",
  scorecard: "スコアカード",
  compact_scorecard: "数字が短縮表示されたスコアカード",
  scorecard_with_dimension: "ディメンション付きスコアカード",
  column: "縦棒グラフ",
  stacked_column: "積み上げ縦棒グラフ",
  percent_stacked_column: "100% 積み上げ縦棒グラフ",
  bar: "棒グラフ",
  stacked_bar: "積み上げ横棒グラフ",
  percent_stacked_bar: "100% 積み上げ横棒グラフ",
  time_series: "時系列グラフ",
  sparkline: "スパークライン グラフ",
  smoothed_time_series: "平滑時系列グラフ",
  stacked_area: "積み上げ面グラフ",
  percent_stacked_area: "100% 積み上げ面グラフ",
  area: "面グラフ",
  pie: "円グラフ",
  donut: "ドーナツグラフ",
  combo: "複合グラフ",
  stacked_combo: "積み上げ複合グラフ",
  line: "折れ線グラフ",
  smoothed_line: "平滑線グラフ",
  boxplot: "箱ひげチャート",
  candlestick: "ローソク足チャート",
  scatter: "散布図",
  bubble: "バブルチャート",
  bullet: "ブレットグラフ",
  gauge: "ゲージ",
  gauge_with_range: "範囲付きのゲージ",
  funnel_smooth: "ファネルグラフの平滑バー",
  funnel_stepped: "ファネルグラフ（階段状バー）",
  funnel_inverted: "ファネルグラフ（逆三角形）",
  waterfall: "ウォーターフォール",
  histogram: "ヒストグラム",
  treemap: "ツリーマップ",
  sankey: "サンキー",
  timeline: "タイムライン",
  pivot_table: "ピボット テーブル",
  pivot_table_with_bars: "棒付きピボット テーブル",
  pivot_table_with_heatmap: "ヒートマップ付きピボット テーブル",
  geo_chart: "マップチャート",
  bubble_map: "バブルマップ",
  filled_map: "塗り分けマップ",
  heatmap_map: "ヒートマップ",
  line_map: "ラインマップ",
  connection_map: "接続マップ",
  composite_map: "複合地図",
  dropdown_list: { controlIcon: "control_popup_list" },
  fixed_list: { controlIcon: "control_open_list" },
  input_box: { controlIcon: "control_textbox" },
  advanced_filter: { controlIcon: "control_search_all" },
  slider: { controlIcon: "control_slider" },
  checkbox: { controlIcon: "control_checkbox" },
  date_range_control: { controlIcon: "calendar_today" },
  dimension_control: { controlIcon: "dimension_control" },
  text: { toolbarIcon: "format_shapes" },
  rectangle: {
    toolbarIcon: "shapes",
    menuIcons: ["check_box_outline_blank", "check_box_outline_blank"],
  },
  image: { toolbarIcon: "image", menuIcons: ["link"] },
  circle: {
    toolbarIcon: "shapes",
    menuIcons: ["check_box_outline_blank", "radio_button_unchecked"],
  },
};
