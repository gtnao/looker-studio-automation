import type { fieldTypes } from "@/domain/data-source";

// The resource menu, and the item that opens the list of the report's data
// sources, by its place in the menu.
export const resourceMenu = { menu: "リソース", manageDataSources: 0 };

// The button under the list that adds a data source to the report.
export const addDataSourceLabel = "データソースを追加";

// The connectors, by the title on their cards.
export const connectorTitles = {
  sheets: "Google スプレッドシート",
  bigquery: "BigQuery",
};

// The ways the Sheets connector finds a spreadsheet. This one's label is the
// same in every language.
export const sheetsByUrl = "URL";

// The BigQuery connector's ways to a table, by their place in its list. The
// first lists recent projects and takes a project's id typed by hand.
export const bigQueryWays = { byProject: 0, publicDatasets: 4 };

// Where each type is in the menu of a field's types: the group it is under,
// and its own label there. A type without a group is in the menu itself.
export const typeLabels: Record<
  (typeof fieldTypes)[number],
  { group?: string; label: string }
> = {
  number: { group: "数値", label: "数値" },
  percent: { group: "数値", label: "%" },
  duration: { group: "数値", label: "期間" },
  text: { label: "テキスト" },
  boolean: { label: "ブール値" },
  date: { group: "日付と時刻", label: "日付" },
  date_time: { group: "日付と時刻", label: "日時" },
  year: { group: "日付と時刻", label: "年" },
  year_quarter: { group: "日付と時刻", label: "年、四半期" },
  year_month: { group: "日付と時刻", label: "年、月" },
  year_week: { group: "日付と時刻", label: "ISO の年と週" },
  date_hour: { group: "日付と時刻", label: "日付、時" },
  date_hour_minute: { group: "日付と時刻", label: "日付、時、分" },
  quarter: { group: "日付と時刻", label: "四半期" },
  month: { group: "日付と時刻", label: "月" },
  week: { group: "日付と時刻", label: "ISO 週" },
  month_day: { group: "日付と時刻", label: "月、日" },
  weekday: { group: "日付と時刻", label: "曜日" },
  day: { group: "日付と時刻", label: "日" },
  hour: { group: "日付と時刻", label: "時" },
  minute: { group: "日付と時刻", label: "分" },
  country: { group: "地域", label: "国" },
  region: { group: "地域", label: "地方行政区画（第 1 レベル）" },
  city: { group: "地域", label: "都市" },
  postal_code: { group: "地域", label: "郵便番号" },
  address: { group: "地域", label: "住所" },
  latitude_longitude: { group: "地域", label: "緯度、経度" },
  url: { group: "URL", label: "URL" },
  image: { group: "URL", label: "画像" },
};

// The group the currencies are under. Each is listed by its code, a dash and
// its name.
export const currencyGroup = "通貨";

// What the confirmation calls a data source the connector is still reading.
export const untitledDataSource = "無題のデータソース";
