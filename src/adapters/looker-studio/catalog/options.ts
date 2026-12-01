import type { AreaOptions } from "@/domain/chart/area";
import type { BarOptions } from "@/domain/chart/bar";
import type { ComboOptions } from "@/domain/chart/combo";
import type { ChartFamily } from "@/domain/chart/kind";
import type { PieOptions } from "@/domain/chart/pie";
import type { ScorecardOptions } from "@/domain/chart/scorecard";
import type { TableOptions } from "@/domain/chart/table";
import type { TimeSeriesOptions } from "@/domain/chart/time-series";
import { areaBindings } from "./area";
import { barBindings } from "./bar";
import type { Bindings } from "./binding";
import { comboBindings } from "./combo";
import { pieBindings } from "./pie";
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
};
