import type { Editor, EditorResult } from "@/ports/editor";

type Call = { method: keyof Editor; args: unknown };

// An editor that does nothing and remembers what it was asked. `refuse` names
// the methods that answer with a failure.
export function createFakeEditor(options: { refuse?: (keyof Editor)[] } = {}) {
  const calls: Call[] = [];
  const answer = <Value extends object>(
    method: keyof Editor,
    args: unknown,
    value: Value,
  ): Promise<EditorResult<Value>> => {
    calls.push({ method, args });
    return Promise.resolve(
      options.refuse?.includes(method)
        ? { ok: false, message: `${method} refused` }
        : { ok: true, ...value },
    );
  };
  const editor: Editor = {
    addDataSource: (args) => answer("addDataSource", args, {}),
    nameReport: (args) => answer("nameReport", args, {}),
    setReportOption: (args) => answer("setReportOption", args, {}),
    setPageOption: (args) => answer("setPageOption", args, {}),
    setValueColors: (args) => answer("setValueColors", args, {}),
    addPage: (args) => answer("addPage", args, {}),
    namePage: (args) => answer("namePage", args, {}),
    addChart: (args) =>
      answer("addChart", args, {
        component: { id: `cd-${calls.length}`, chart: args.chart },
      }),
    bindDataSource: (args) => answer("bindDataSource", args, {}),
    setText: (args) => answer("setText", args, {}),
    setFields: (args) => answer("setFields", args, {}),
    setSort: (args) => answer("setSort", args, {}),
    setFilters: (args) => answer("setFilters", args, {}),
    setDateRange: (args) => answer("setDateRange", args, {}),
    setComparisonDateRange: (args) =>
      answer("setComparisonDateRange", args, {}),
    editField: (args) => answer("editField", args, {}),
    setRanges: (args) => answer("setRanges", args, {}),
    setConditionalFormats: (args) => answer("setConditionalFormats", args, {}),
    resizeColumns: (args) => answer("resizeColumns", args, {}),
    makeReportLevel: (args) => answer("makeReportLevel", args, {}),
    groupComponents: (args) => answer("groupComponents", args, {}),
    setOption: (args) => answer("setOption", args, {}),
    checkDrawn: (args) => answer("checkDrawn", args, {}),
  };
  return { editor, calls };
}
