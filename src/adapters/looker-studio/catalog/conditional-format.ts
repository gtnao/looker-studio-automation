import type { FormatCondition } from "@/domain/format-condition";

// The field of the style tab that lists a chart's conditional formats.
export const conditionalFormatCell = "conditionalFormat";

// The labels of the rule's dropdown, which carries nothing else to tell its
// options apart.
export const formatConditionLabels: Record<FormatCondition, string> = {
  equals: "等しい",
  not_equals: "等しくない",
  greater: "上回る",
  greater_or_equal: "次の値以上",
  less: "未満",
  less_or_equal: "次の値以下",
  contains: "含む",
  not_contains: "次を含まない",
  starts_with: "次で始まる",
  regexp: "正規表現",
  empty: "空",
  not_empty: "空ではない",
};
