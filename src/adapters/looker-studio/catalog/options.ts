import type { AreaOptions } from "@/domain/chart/area";
import type { BarOptions } from "@/domain/chart/bar";
import type { BulletOptions } from "@/domain/chart/bullet";
import type { ComboOptions } from "@/domain/chart/combo";
import type { GaugeOptions } from "@/domain/chart/gauge";
import type { ChartFamily } from "@/domain/chart/kind";
import type { PieOptions } from "@/domain/chart/pie";
import type { ScatterOptions } from "@/domain/chart/scatter";
import type { ScorecardOptions } from "@/domain/chart/scorecard";
import type { TableOptions } from "@/domain/chart/table";
import type { TimeSeriesOptions } from "@/domain/chart/time-series";
import { areaBindings } from "./area";
import { barBindings } from "./bar";
import type { Bindings } from "./binding";
import { bulletBindings } from "./bullet";
import { comboBindings } from "./combo";
import { gaugeBindings } from "./gauge";
import { pieBindings } from "./pie";
import { scatterBindings } from "./scatter";
import { scorecardBindings } from "./scorecard";
import { tableBindings } from "./table";
import { timeSeriesBindings } from "./time-series";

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
};
