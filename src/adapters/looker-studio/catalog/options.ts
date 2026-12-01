import type { ChartKind } from "@/domain/chart/kind";
import type { TableOptions } from "@/domain/chart/table";
import type { Bindings } from "./binding";
import { tableBindings } from "./table";

type OptionsOf = {
  table: TableOptions;
};

export const optionBindings: {
  [Kind in ChartKind]: Bindings<OptionsOf[Kind]>;
} = {
  table: tableBindings,
};
