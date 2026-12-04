import { z } from "zod";

// What a field of a data source holds, as the data source's own list of
// fields names it. A currency is named by its three-letter code.
export const fieldTypes = [
  "number",
  "percent",
  "duration",
  "text",
  "boolean",
  "date",
  "date_time",
  "year",
  "year_quarter",
  "year_month",
  "year_week",
  "date_hour",
  "date_hour_minute",
  "quarter",
  "month",
  "week",
  "month_day",
  "weekday",
  "day",
  "hour",
  "minute",
  "country",
  "region",
  "city",
  "postal_code",
  "address",
  "latitude_longitude",
  "url",
  "image",
] as const;

export type FieldType = (typeof fieldTypes)[number] | string;

const sourceFieldSchema = z
  .strictObject({
    // The field, by the name the table or the sheet gives it.
    name: z.string().min(1),
    // The name the report gives it, which the components then name it by. A
    // BigQuery column keeps to plain letters, and is named for its readers
    // here: the connector reads no column named in another script.
    label: z.string().min(1).optional(),
    type: z
      .union([z.enum(fieldTypes), z.string().regex(/^[A-Z]{3}$/)])
      .optional(),
  })
  .refine((field) => field.label != null || field.type != null, {
    message: "A field is listed for its label, its type, or both",
  });

const sheetsSchema = z.strictObject({
  // The address of the spreadsheet, as the browser shows it.
  url: z.url(),
  worksheet: z.string().min(1),
});

const bigQuerySchema = z.strictObject({
  // The project that holds the table, by its id. For one of Google's public
  // datasets this is bigquery-public-data.
  project: z.string().min(1),
  dataset: z.string().min(1),
  table: z.string().min(1),
  // The project the queries are charged to, by the name the connector lists
  // it under. A public dataset needs one: its own project charges no one.
  billingProject: z.string().min(1).optional(),
});

const shared = {
  // The name the data source has in the report, which the components use.
  name: z.string().min(1),
  // The fields the report names or types otherwise than the connector did.
  fields: z.array(sourceFieldSchema).optional(),
};

// A data source the report holds: where its rows come from, and what the
// report calls it.
export const dataSourceSchema = z
  .union([
    z.strictObject({ ...shared, sheets: sheetsSchema }),
    z.strictObject({ ...shared, bigquery: bigQuerySchema }),
  ])
  .refine(
    (source) =>
      !("bigquery" in source) ||
      (source.bigquery.project === publicProject) ===
        (source.bigquery.billingProject != null),
    {
      message:
        "billingProject goes with project bigquery-public-data, and only with it",
    },
  );

export type DataSource = z.infer<typeof dataSourceSchema>;

export const publicProject = "bigquery-public-data";
