import type { FilterCondition } from "@/domain/filter-condition";

// The field of the setup tab that lists a chart's filters.
export const filterListCell = "filters";

// The labels of the filter editor's dropdowns, which carry nothing else to
// tell their options apart.
export const conditionLabels: Record<FilterCondition, string> = {
  equals: "次に等しい（=）",
  contains: "含む",
  starts_with: "次で始まる",
  regexp_match: "次と一致する正規表現",
  regexp_contains: "次を含む正規表現",
  in: "次に含まれる",
  between: "次の範囲内（>= && <=）",
  greater_or_equal: "次の値以上（>=）",
  greater: "次の値より大きい（>）",
  less_or_equal: "次の値以下（<=）",
  less: "次の値より小さい（<）",
  is_null: "null である",
};

export const inclusionLabels = { include: "一致条件", exclude: "除外条件" };

// What the button beside an expression reads, and its menu offers, when it
// adds an alternative to the expression and not a row to the filter.
export const alternativeLabel = "OR";
