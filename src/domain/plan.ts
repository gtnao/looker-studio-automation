import type { Formula } from "./calculated-field";
import { type ChartFamily, type ChartKind, familyOf } from "./chart/kind";
import type { OptionPath, OptionValue } from "./chart/options";
import type { Sort, SortTarget } from "./chart/sort";
import type { ColumnWidths } from "./chart/table";
import {
  type ConditionalFormat,
  type FormatExpression,
  formatRows,
} from "./conditional-format";
import type { Component, Dashboard, Page } from "./dashboard";
import type { DataSource } from "./data-source";
import type { ComparisonDateRange, DateRange } from "./date-range";
import type { FieldEdit } from "./field-edit";
import { type Filter, type FilterExpression, filterRows } from "./filter";
import { placementLayout } from "./layout";
import type { Rect } from "./rect";
import type { Scope } from "./scope";

// `names` run last: a page is named in the report's list of pages, which the
// editor only shows once the report has more than one.
export type Plan = {
  report: ReportStep[];
  pages: PagePlan[];
  names: Extract<Step, { kind: "namePage" }>[];
};

// A step on the report as a whole, taken before any page is drawn.
export type ReportStep = Extract<
  Step,
  { kind: "addDataSource" | "nameReport" | "setOption" | "setValueColors" }
>;

export type ValueColor = { value: string; color: string };

// A page's own steps come before its components: the first page is the one
// the report opens on, and each page after it is added.
export type PagePlan = {
  steps: Extract<Step, { kind: "addPage" }>[];
  // The page's own options, set once the editor is on the page.
  options?: Extract<Step, { kind: "setPageOption" }>[];
  components: ComponentPlan[];
  // Taken once the components are placed: each names components by id.
  groups?: Extract<Step, { kind: "group" }>[];
};

export type ComponentPlan = {
  id: string;
  chart: ChartKind;
  rect: Rect;
  // The address of the picture, for an image: the editor asks for it before
  // it places one.
  imageUrl?: string;
  steps: Step[];
};

export type Step =
  // Gives the report the data source, unless it holds one of the name, and
  // sets the types of its fields either way.
  | { kind: "addDataSource"; source: DataSource }
  | { kind: "bindDataSource"; dataSource: string }
  | { kind: "setText"; text: string }
  | {
      kind: "setFields";
      slot: FieldSlot;
      fields: string[];
      // Each of the fields that is a calculated one.
      formulas?: Record<string, Formula>;
    }
  | {
      kind: "setSort";
      target: SortTarget;
      sorts: Sort[];
      // The formulas of the calculated fields among the sorts' fields: a
      // chart may sort by a field it does not show, which is then made where
      // the sort is set.
      formulas?: Record<string, Formula>;
    }
  | { kind: "setFilters"; filters: PlannedFilter[] }
  | { kind: "setDateRange"; range: DateRange }
  | { kind: "setComparisonDateRange"; range: ComparisonDateRange }
  | { kind: "setRanges"; ranges: number[] }
  | { kind: "editField"; edit: FieldEdit }
  | { kind: "setConditionalFormats"; formats: PlannedFormat[] }
  | { kind: "setOption"; path: OptionPath; value: OptionValue }
  | { kind: "setValueColors"; colors: ValueColor[] }
  // An option of the page shown, as against one of the report.
  | { kind: "setPageOption"; path: OptionPath; value: OptionValue }
  | { kind: "resizeColumns"; widths: ColumnWidths }
  | { kind: "makeReportLevel" }
  | { kind: "group"; components: string[] }
  // With a name, the page is named as it is added, and is not added to a
  // report that already has a page of that name.
  | { kind: "addPage"; name?: string }
  // `page` counts from 1.
  | { kind: "namePage"; page: number; name: string }
  | { kind: "nameReport"; name: string };

// A filter as the rows of expressions the editor lays it out in: a row passes
// when one of its expressions holds, the filter when every row passes.
export type PlannedFilter = { name: string; rows: FilterExpression[][] };

// A conditional format with its rule as rows of alternatives, as a filter's.
export type PlannedFormat = Omit<ConditionalFormat, "all"> & {
  rows: FormatExpression[][];
};

export type FieldSlot = (
  | (typeof fieldProperties)[number]
  | (typeof gatedFieldProperties)[number]
)["slot"];

// With no scope, the plan is for an empty report: its one page becomes the
// definition's first. With a scope, it is for a report that already has
// pages, and holds only the parts the scope names.
export function planDashboard(dashboard: Dashboard, scope: Scope = []): Plan {
  if (scope.length === 0) {
    return {
      report: [...sourceSteps(dashboard), ...reportSteps(dashboard)],
      pages: dashboard.pages.map((page, index) => ({
        steps: index === 0 ? [] : [{ kind: "addPage" } as const],
        ...planPage(page, dashboard),
      })),
      names: dashboard.pages.flatMap((page, index) =>
        page.name == null
          ? []
          : [{ kind: "namePage", page: index + 1, name: page.name } as const],
      ),
    };
  }
  const pages = scope.flatMap((part) => {
    if (part.kind !== "page") {
      return [];
    }
    const page = dashboard.pages.find(
      (candidate) => candidate.name === part.name,
    );
    return page == null ? [] : [{ name: part.name, page }];
  });
  return {
    report: [
      ...(scope.some((part) => part.kind === "sources")
        ? sourceSteps(dashboard)
        : []),
      ...(scope.some((part) => part.kind === "settings")
        ? reportSteps(dashboard)
        : pages.length === 0
          ? []
          : // Components are placed under this layout, whatever else the
            // report is left as.
            optionSteps(["layout"], placementLayout)),
    ],
    // Each page is new to the report. Where it will stand among the report's
    // pages is not known here, so it is named as it is added and not, as the
    // pages of a whole definition are, by its position afterwards.
    pages: pages.map(({ name, page }) => ({
      steps: [{ kind: "addPage", name } as const],
      ...planPage(page, dashboard),
    })),
    names: [],
  };
}

function pageOptions(page: Page): Extract<Step, { kind: "setPageOption" }>[] {
  const option = (key: string, value: OptionValue) => ({
    kind: "setPageOption" as const,
    path: [key],
    value,
  });
  return [
    ...(page.backgroundColor == null
      ? []
      : [option("backgroundColor", page.backgroundColor)]),
    // A page takes a size of its own once it is told not to follow the
    // report's.
    ...(page.canvas == null
      ? []
      : [
          option("canvasSize", "custom"),
          option("canvasWidth", page.canvas.width),
          option("canvasHeight", page.canvas.height),
        ]),
  ];
}

function sourceSteps(dashboard: Dashboard): ReportStep[] {
  return (dashboard.dataSources ?? []).map(
    (source) => ({ kind: "addDataSource", source }) as const,
  );
}

function reportSteps(dashboard: Dashboard): ReportStep[] {
  return [
    ...(dashboard.title == null
      ? []
      : [{ kind: "nameReport", name: dashboard.title } as const]),
    ...optionSteps(["theme"], { preset: dashboard.theme }),
    // The canvas is sized before anything is placed on it.
    ...optionSteps(["layout"], {
      ...(dashboard.canvas == null
        ? {}
        : {
            canvasWidth: dashboard.canvas.width,
            canvasHeight: dashboard.canvas.height,
          }),
      ...placementLayout,
    }),
    ...optionSteps(["viewMode"], dashboard.viewMode ?? {}),
    ...valueColorSteps(dashboard),
  ];
}

function planPage(
  page: Page,
  dashboard: Dashboard,
): Pick<PagePlan, "options" | "components" | "groups"> {
  const options = pageOptions(page);
  return {
    ...(options.length === 0 ? {} : { options }),
    components: page.components.map((component) =>
      planComponent(component, dashboard.filters ?? []),
    ),
    ...(page.groups == null
      ? {}
      : {
          groups: page.groups.map(
            (components) => ({ kind: "group", components }) as const,
          ),
        }),
  };
}

function valueColorSteps(dashboard: Dashboard): ReportStep[] {
  if (dashboard.valueColors == null) {
    return [];
  }
  const colors = Object.entries(dashboard.valueColors).map(
    ([value, color]) => ({ value, color }),
  );
  return [{ kind: "setValueColors", colors }];
}

function planComponent(component: Component, filters: Filter[]): ComponentPlan {
  const plan = planSteps(component, filters);
  const calculated =
    ("calculatedFields" in component ? component.calculatedFields : null) ?? [];
  return {
    ...plan,
    steps: plan.steps.map((step) => {
      if (step.kind !== "setFields" && step.kind !== "setSort") {
        return step;
      }
      const names =
        step.kind === "setFields"
          ? step.fields
          : step.sorts.map((sort) => sort.field);
      const used = calculated.filter(({ name }) => names.includes(name));
      return used.length === 0
        ? step
        : {
            ...step,
            formulas: Object.fromEntries(
              used.map(({ name, ...formula }) => [name, formula]),
            ),
          };
    }),
  };
}

function planSteps(component: Component, filters: Filter[]): ComponentPlan {
  return {
    id: component.id,
    chart: component.type,
    rect: component.rect,
    ...("url" in component ? { imageUrl: component.url } : {}),
    steps: [
      // The data source comes first: the fields a chart offers are the fields
      // of its data source.
      ...("dataSource" in component
        ? [
            {
              kind: "bindDataSource",
              dataSource: component.dataSource,
            } as const,
          ]
        : []),
      ...("text" in component
        ? [{ kind: "setText", text: component.text } as const]
        : []),
      ...fieldProperties.flatMap((property) => fieldSteps(component, property)),
      ...filterSteps(component, filters),
      ...dateRangeSteps(component),
      // Sorting follows the fields: a chart sorts by what it shows.
      ...(sortsAfterEdits(component) ? [] : sortSteps(component)),
      ...setupSteps(component),
      // A field is renamed once everything that names it has been set.
      ...(("fieldEdits" in component ? component.fieldEdits : null) ?? []).map(
        (edit): Step => ({ kind: "editField", edit }),
      ),
      ...optionSteps(["style"], component.style),
      // A gauge drops a range that ends past its axis, which the style sets.
      ...rangeSteps(component),
      // The formats color what the style has laid out.
      ...conditionalFormatSteps(component),
      // A field made for a sort has no name, and the formats' list of fields
      // comes up empty once the table holds one: the sorts come last.
      ...(sortsAfterEdits(component) ? sortSteps(component) : []),
      // The columns are sized once they hold what they will show.
      ...("columnWidths" in component && component.columnWidths != null
        ? [{ kind: "resizeColumns", widths: component.columnWidths } as const]
        : []),
      // Last, so that everything else is set with the component on its page.
      ...(component.reportLevel === true
        ? [{ kind: "makeReportLevel" } as const]
        : []),
    ],
  };
}

// The setup options, with each list of fields that an option calls up set
// right after that option: the options that follow may depend on what the
// list holds (a default level is one of the levels), and a chart left with
// the option on and the list empty is one the editor cannot save.
function setupSteps(component: Component): Step[] {
  const steps: Step[] = optionSteps(
    ["setup"],
    "setup" in component ? component.setup : null,
  );
  for (const property of gatedFieldProperties) {
    const gate = steps.findIndex(
      (step) =>
        step.kind === "setOption" && step.path.join(".") === property.after,
    );
    steps.splice(
      gate === -1 ? steps.length : gate + 1,
      0,
      ...fieldSteps(component, property),
    );
  }
  return steps;
}

const brokenDownFamilies: ChartFamily[] = [
  "bar",
  "time_series",
  "area",
  "combo",
  "histogram",
];

function fieldSteps(
  component: Component,
  { property, slot }: { property: string; slot: FieldSlot },
): Step[] {
  const fields = (component as Record<string, unknown>)[property];
  if (fields == null) {
    // A new chart of some kinds comes broken down by a dimension of the
    // editor's choosing: a chart defined without one is cleared of it.
    return property === "breakdownDimension" &&
      brokenDownFamilies.includes(familyOf(component.type))
      ? [{ kind: "setFields", slot, fields: [] }]
      : [];
  }
  return [
    {
      kind: "setFields",
      slot,
      fields: (Array.isArray(fields) ? fields : [fields]) as string[],
    },
  ];
}

function sortSteps(component: Component): Step[] {
  const edits =
    (sortsAfterEdits(component) && "fieldEdits" in component
      ? component.fieldEdits
      : null) ?? [];
  // Past its edits, a field goes by the name an edit gave it.
  const named = (field: string) =>
    edits.find((edit) => edit.field === field)?.name ?? field;
  return sortProperties.flatMap(({ property, target }) => {
    const sort = (component as Record<string, unknown>)[property];
    if (sort == null) {
      return [];
    }
    const sorts = ((Array.isArray(sort) ? sort : [sort]) as Sort[]).map(
      (one) => ({ ...one, field: named(one.field) }),
    );
    return [{ kind: "setSort", target, sorts }];
  });
}

// A pivot table goes back to the editor's own sorts when one of its fields
// is edited, so its sorts are set once its fields have been.
function sortsAfterEdits(component: Component): boolean {
  return component.type === "pivot_table";
}

// A step carries the filters whole: the editor makes the ones the report does
// not have yet.
function filterSteps(component: Component, filters: Filter[]): Step[] {
  if (!("filters" in component) || component.filters == null) {
    return [];
  }
  const used = component.filters.map((name) => {
    const filter = filters.find((candidate) => candidate.name === name);
    if (filter == null) {
      throw new Error(`No filter is named ${name}`);
    }
    return { name, rows: filterRows(filter) };
  });
  return [{ kind: "setFilters", filters: used }];
}

// The comparison follows the range it is relative to.
function dateRangeSteps(component: Component): Step[] {
  const steps: Step[] = [];
  if ("dateRange" in component && component.dateRange != null) {
    steps.push({ kind: "setDateRange", range: component.dateRange });
  }
  if (
    "comparisonDateRange" in component &&
    component.comparisonDateRange != null
  ) {
    steps.push({
      kind: "setComparisonDateRange",
      range: component.comparisonDateRange,
    });
  }
  return steps;
}

function conditionalFormatSteps(component: Component): Step[] {
  if (
    !("conditionalFormats" in component) ||
    component.conditionalFormats == null
  ) {
    return [];
  }
  const formats = component.conditionalFormats.map((format) => {
    const { all: _all, ...rest } = format;
    return { ...rest, rows: formatRows(format) };
  });
  return [{ kind: "setConditionalFormats", formats }];
}

function rangeSteps(component: Component): Step[] {
  return "ranges" in component && component.ranges != null
    ? [{ kind: "setRanges", ranges: component.ranges }]
    : [];
}

// One step for each option the definition sets, in the order the schema
// declares them (the order parsing leaves the keys in).
function optionSteps(
  path: OptionPath,
  node: unknown,
): Extract<Step, { kind: "setOption" }>[] {
  if (node == null) {
    return [];
  }
  if (Array.isArray(node)) {
    return node.flatMap((item, index) => optionSteps([...path, index], item));
  }
  if (typeof node === "object") {
    return Object.entries(node).flatMap(([key, value]) =>
      optionSteps([...path, key], value),
    );
  }
  if (
    typeof node === "boolean" ||
    typeof node === "string" ||
    typeof node === "number"
  ) {
    return [{ kind: "setOption", path, value: node }];
  }
  throw new Error(`An option cannot be ${typeof node}`);
}

// The properties of a definition that hold fields, in the order their steps
// run, and the slot of the chart each fills. A property holds one field or a
// list of them.
export const fieldProperties = [
  { property: "controlField", slot: "controlField" },
  { property: "dimensions", slot: "dimension" },
  { property: "dimension", slot: "dimension" },
  { property: "rowDimensions", slot: "rowDimension" },
  { property: "columnDimensions", slot: "columnDimension" },
  { property: "location", slot: "location" },
  { property: "connectWith", slot: "connectWith" },
  { property: "rowLabel", slot: "rowLabel" },
  { property: "barLabel", slot: "barLabel" },
  { property: "startTime", slot: "startTime" },
  { property: "endTime", slot: "endTime" },
  { property: "duration", slot: "duration" },
  { property: "tooltip", slot: "tooltip" },
  { property: "breakdownDimension", slot: "breakdownDimension" },
  { property: "metrics", slot: "metric" },
  { property: "metric", slot: "metric" },
  { property: "metricX", slot: "metricX" },
  { property: "metricY", slot: "metricY" },
  { property: "metricSize", slot: "metricSize" },
  { property: "weightMetric", slot: "weightMetric" },
  { property: "sizeMetric", slot: "sizeMetric" },
  { property: "colorMetric", slot: "colorMetric" },
  { property: "additionalMetric", slot: "additionalMetric" },
  { property: "mapColorDimension", slot: "mapColorDimension" },
  { property: "secondaryLabelMetric", slot: "secondaryLabelMetric" },
  { property: "sparklineDimension", slot: "sparklineDimension" },
  { property: "dateRangeDimension", slot: "dateRangeDimension" },
] as const;

// The properties whose fields the chart has a list for only once an option is
// set, and the option that calls the list up.
export const gatedFieldProperties = [
  {
    property: "drillDownDimensions",
    slot: "dimension",
    after: "setup.drillDown",
  },
  {
    property: "optionalMetrics",
    slot: "optionalMetric",
    after: "setup.optionalMetrics",
  },
  {
    property: "comparisonMetric",
    slot: "comparisonMetric",
    after: "setup.comparison.type",
  },
  {
    property: "colorDimension",
    slot: "colorDimension",
    after: "setup.colorBy",
  },
] as const;

export const sortProperties = [
  { property: "sort", target: "primary" },
  { property: "secondarySort", target: "secondary" },
  { property: "rowSort", target: "row" },
  { property: "columnSort", target: "column" },
] as const;
