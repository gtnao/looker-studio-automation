import type { ChartFamily } from "@/domain/chart/kind";
import type { ScorecardOptions } from "@/domain/chart/scorecard";
import type { TableOptions } from "@/domain/chart/table";
import type { Bindings } from "./binding";
import { scorecardBindings } from "./scorecard";
import { tableBindings } from "./table";

type OptionsOf = {
  table: TableOptions;
  scorecard: ScorecardOptions;
};

export const optionBindings: {
  [Family in ChartFamily]: Bindings<OptionsOf[Family]>;
} = {
  table: tableBindings,
  scorecard: scorecardBindings,
};
