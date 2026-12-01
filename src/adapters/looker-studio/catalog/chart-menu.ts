import type { ChartKind } from "@/domain/chart/kind";

// The label each kind of chart carries in the editor's add chart menu.
export const chartMenuLabels: Record<ChartKind, string> = {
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
};
