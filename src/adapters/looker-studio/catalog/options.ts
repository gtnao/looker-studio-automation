import type { AreaOptions } from "@/domain/chart/area";
import type { BarOptions } from "@/domain/chart/bar";
import type { BulletOptions } from "@/domain/chart/bullet";
import type { ComboOptions } from "@/domain/chart/combo";
import type {
  CheckboxOptions,
  DateRangeControlOptions,
  DimensionControlOptions,
  ListControlOptions,
  SearchControlOptions,
  SliderOptions,
} from "@/domain/chart/control";
import type { FunnelOptions } from "@/domain/chart/funnel";
import type { GaugeOptions } from "@/domain/chart/gauge";
import type { GeoChartOptions } from "@/domain/chart/geo-chart";
import type { GoogleMapOptions } from "@/domain/chart/google-map";
import type { HistogramOptions } from "@/domain/chart/histogram";
import type { ImageOptions } from "@/domain/chart/image";
import type { ChartFamily } from "@/domain/chart/kind";
import type { PieOptions } from "@/domain/chart/pie";
import type { PivotTableOptions } from "@/domain/chart/pivot-table";
import type { SankeyOptions } from "@/domain/chart/sankey";
import type { ScatterOptions } from "@/domain/chart/scatter";
import type { ScorecardOptions } from "@/domain/chart/scorecard";
import type { ShapeOptions } from "@/domain/chart/shape";
import type { TableOptions } from "@/domain/chart/table";
import type { TextOptions } from "@/domain/chart/text";
import type { TimeSeriesOptions } from "@/domain/chart/time-series";
import type { TimelineOptions } from "@/domain/chart/timeline";
import type { TreemapOptions } from "@/domain/chart/treemap";
import type { WaterfallOptions } from "@/domain/chart/waterfall";
import { areaBindings } from "./area";
import { barBindings } from "./bar";
import type { Bindings } from "./binding";
import { bulletBindings } from "./bullet";
import { comboBindings } from "./combo";
import {
  checkboxBindings,
  dateRangeControlBindings,
  dimensionControlBindings,
  listControlBindings,
  searchControlBindings,
  sliderBindings,
} from "./control";
import { funnelBindings } from "./funnel";
import { gaugeBindings } from "./gauge";
import { geoChartBindings } from "./geo-chart";
import { googleMapBindings } from "./google-map";
import { histogramBindings } from "./histogram";
import { imageBindings } from "./image";
import { pieBindings } from "./pie";
import { pivotTableBindings } from "./pivot-table";
import { sankeyBindings } from "./sankey";
import { scatterBindings } from "./scatter";
import { scorecardBindings } from "./scorecard";
import { shapeBindings } from "./shape";
import { tableBindings } from "./table";
import { textBindings } from "./text";
import { timeSeriesBindings } from "./time-series";
import { timelineBindings } from "./timeline";
import { treemapBindings } from "./treemap";
import { waterfallBindings } from "./waterfall";

type OptionsOf = {
  table: TableOptions;
  scorecard: ScorecardOptions;
  bar: BarOptions;
  time_series: TimeSeriesOptions;
  area: AreaOptions;
  pie: PieOptions;
  combo: ComboOptions;
  scatter: ScatterOptions;
  bullet: BulletOptions;
  gauge: GaugeOptions;
  funnel: FunnelOptions;
  waterfall: WaterfallOptions;
  histogram: HistogramOptions;
  treemap: TreemapOptions;
  sankey: SankeyOptions;
  timeline: TimelineOptions;
  pivot_table: PivotTableOptions;
  geo_chart: GeoChartOptions;
  google_map: GoogleMapOptions;
  list_control: ListControlOptions;
  search_control: SearchControlOptions;
  slider: SliderOptions;
  checkbox: CheckboxOptions;
  date_range_control: DateRangeControlOptions;
  dimension_control: DimensionControlOptions;
  text: TextOptions;
  shape: ShapeOptions;
  image: ImageOptions;
};

export const optionBindings: {
  [Family in ChartFamily]: Bindings<OptionsOf[Family]>;
} = {
  table: tableBindings,
  scorecard: scorecardBindings,
  bar: barBindings,
  time_series: timeSeriesBindings,
  area: areaBindings,
  pie: pieBindings,
  combo: comboBindings,
  scatter: scatterBindings,
  bullet: bulletBindings,
  gauge: gaugeBindings,
  funnel: funnelBindings,
  waterfall: waterfallBindings,
  histogram: histogramBindings,
  treemap: treemapBindings,
  sankey: sankeyBindings,
  timeline: timelineBindings,
  pivot_table: pivotTableBindings,
  geo_chart: geoChartBindings,
  google_map: googleMapBindings,
  list_control: listControlBindings,
  search_control: searchControlBindings,
  slider: sliderBindings,
  checkbox: checkboxBindings,
  date_range_control: dateRangeControlBindings,
  dimension_control: dimensionControlBindings,
  text: textBindings,
  shape: shapeBindings,
  image: imageBindings,
};
