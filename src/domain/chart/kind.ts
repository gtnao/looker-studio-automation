export const chartKinds = ["table"] as const;

export type ChartKind = (typeof chartKinds)[number];
