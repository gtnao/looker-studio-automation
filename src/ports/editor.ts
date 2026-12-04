import type { Formula } from "@/domain/calculated-field";
import type { ChartKind } from "@/domain/chart/kind";
import type { OptionPath, OptionValue } from "@/domain/chart/options";
import type { Sort, SortTarget } from "@/domain/chart/sort";
import type { ColumnWidths } from "@/domain/chart/table";
import type { DataSource } from "@/domain/data-source";
import type { ComparisonDateRange, DateRange } from "@/domain/date-range";
import type { FieldEdit } from "@/domain/field-edit";
import type {
  FieldSlot,
  PlannedFilter,
  PlannedFormat,
  ValueColor,
} from "@/domain/plan";
import type { Rect } from "@/domain/rect";

// The report editor, as the steps of a plan see it. A method answers ok only
// after it has read the editor back and found the state it was asked for.
export interface Editor {
  // Makes the report hold the data source under its name, with its fields
  // of the types given. A report that holds one of the name keeps it.
  addDataSource(args: { source: DataSource }): Promise<EditorResult>;
  // Gives the report its name.
  nameReport(args: { name: string }): Promise<EditorResult>;
  setReportOption(args: {
    path: OptionPath;
    value: OptionValue;
  }): Promise<EditorResult>;
  // Sets an option of the page the editor shows.
  setPageOption(args: {
    path: OptionPath;
    value: OptionValue;
  }): Promise<EditorResult>;
  // Gives each of these values of a dimension its color, across the report.
  setValueColors(args: { colors: ValueColor[] }): Promise<EditorResult>;
  // Adds a page after the report's last and turns to it. Given a name, it
  // names the page too, and refuses when the report already has a page of
  // that name: the page would be added a second time.
  addPage(args: { name?: string }): Promise<EditorResult>;
  // Names a page, counted from 1, in the report's list of pages.
  namePage(args: { page: number; name: string }): Promise<EditorResult>;
  addChart(args: {
    chart: ChartKind;
    rect: Rect;
    // The address of the picture, for an image.
    imageUrl?: string;
  }): Promise<EditorResult<{ component: ComponentHandle }>>;
  bindDataSource(args: {
    component: ComponentHandle;
    dataSource: string;
  }): Promise<EditorResult>;
  // Writes the text of a text element, in place of what it holds.
  setText(args: {
    component: ComponentHandle;
    text: string;
  }): Promise<EditorResult>;
  setFields(args: {
    component: ComponentHandle;
    slot: FieldSlot;
    fields: string[];
    // Each of the fields that is a calculated one.
    formulas?: Record<string, Formula>;
  }): Promise<EditorResult>;
  setSort(args: {
    component: ComponentHandle;
    target: SortTarget;
    sorts: Sort[];
    // The formulas of the calculated fields among the sorts' fields.
    formulas?: Record<string, Formula>;
  }): Promise<EditorResult>;
  // Makes the chart use exactly these filters, making the ones the report
  // does not have yet. A filter is known by its name.
  setFilters(args: {
    component: ComponentHandle;
    filters: PlannedFilter[];
  }): Promise<EditorResult>;
  // Makes the chart show these dates, whatever dates the report shows.
  setDateRange(args: {
    component: ComponentHandle;
    range: DateRange;
  }): Promise<EditorResult>;
  // Makes the chart compare its dates against these.
  setComparisonDateRange(args: {
    component: ComponentHandle;
    range: ComparisonDateRange;
  }): Promise<EditorResult>;
  // Changes a field as the chart uses it.
  editField(args: {
    component: ComponentHandle;
    edit: FieldEdit;
  }): Promise<EditorResult>;
  // Makes the chart's scale hold exactly these ranges, each named by where it
  // ends.
  setRanges(args: {
    component: ComponentHandle;
    ranges: number[];
  }): Promise<EditorResult>;
  // Makes the chart hold exactly these conditional formats, in this order.
  setConditionalFormats(args: {
    component: ComponentHandle;
    formats: PlannedFormat[];
  }): Promise<EditorResult>;
  // Sizes the columns of a table.
  resizeColumns(args: {
    component: ComponentHandle;
    widths: ColumnWidths;
  }): Promise<EditorResult>;
  // Puts the component on every page of the report.
  makeReportLevel(args: { component: ComponentHandle }): Promise<EditorResult>;
  // Makes one group of these components, which are on the page shown.
  groupComponents(args: {
    components: ComponentHandle[];
  }): Promise<EditorResult>;
  setOption(args: {
    component: ComponentHandle;
    path: OptionPath;
    value: OptionValue;
  }): Promise<EditorResult>;
  // Answers ok when the chart shows its data, and with the error the editor
  // shows in its place when it does not.
  checkDrawn(args: { component: ComponentHandle }): Promise<EditorResult>;
}

export type ComponentHandle = { id: string; chart: ChartKind };

export type EditorResult<Value extends object = object> =
  | ({ ok: true } & Value)
  | { ok: false; message: string };
