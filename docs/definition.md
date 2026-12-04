# Writing a definition

A definition is one YAML file that says what a report holds: its data
sources, its settings, and the components on each page. This page is enough
to write one without reading the source. Where it stops, the files named in
it go on:

- `fixtures/<family>.yaml` sets every option of one family of charts, and is
  the reference for the keys under `setup` and `style`.
- `examples/retail-overview.yaml` is a whole dashboard in one look.
- `examples/every-chart.yaml` uses every kind of component once.
- `src/domain/` holds the schema itself.

## How to work

1. Learn the data first: the name of each data source, and the names of its
   fields as the report shows them. A component names a field by that name,
   letter for letter. A name the data source does not have fails the step
   that sets it, not the build.
2. Write the definition. Every object is strict: a key the schema does not
   know is an error.
3. Check it. The build is the validation, and names the path of what is
   wrong:

   ```sh
   pnpm dev build dashboard.yaml -o dashboard.js
   # pages.0.components.2.rect.x: Invalid number: must be a multiple of 10
   ```

4. Run the script in an empty report (see the README), and read
   `lookerStudioAutomationReport`: it lists each step with whether it held.
   A component whose step failed is corrected in the definition and its page
   built again with `--only page:<name>` in a report that lacks that page.

## The whole file

```yaml
title: Sales report # optional: the report's name
theme: default # optional: one of the editor's themes
canvas: { width: 1200, height: 900 } # optional: the size of every page
viewMode: # optional: what a viewer sees around the pages
  header: auto_hide # always | auto_hide | initially_hidden
  navigation: left # left | tab | top_left | hidden
  displayMode: fit_to_width # fit_to_width | actual_size
  margin: true
dataSources: [] # optional: see "Data sources"
filters: [] # optional: see "Filters"
valueColors: # optional: the color of a dimension's value,
  Online: "#1a73e8" #   wherever a chart colors by a dimension
pages: # required: one page at least
  - name: Sales # optional: the page's name in the list of pages
    backgroundColor: "#ffffff" # optional
    canvas: { width: 1200, height: 1600 } # optional: this page's own size
    components: [] # required: see "Components"
    groups: # optional: components the editor moves as one
      - [title_text, title_panel]
```

`theme` is one of `default`, `edge`, `constellation`, `groovy`, `insight`,
`ocean`, `harvest`, `eucalyptus`, `pop`, `fog`, `lagoon`, `executive`,
`forest`, `royal` and the others listed as `themes` in
`src/domain/chart/choices.ts`.

Rules that hold everywhere:

- A length is a whole number of pixels. `rect` and `canvas` lie on a grid of
  10: every one of their numbers is a multiple of 10. A canvas is at most
  2000 wide.
- A color is `"#rrggbb"` in lower case, quoted, or `transparent`.
- A day is written `2024-01-15`.
- An option left out keeps what the editor gives a new chart. Only what
  differs is written.

## Data sources

```yaml
dataSources:
  - name: orders # what the report calls it; components name this
    bigquery:
      project: my-project
      dataset: mart
      table: orders
    fields: # optional: only the fields to rename or retype
      - { name: order_month, label: Month, type: year_month }
      - { name: sales, label: Sales, type: JPY }
      - { name: margin_rate, type: percent }
  - name: targets
    sheets:
      url: https://docs.google.com/spreadsheets/d/…/edit
      worksheet: targets
  - name: names # a table of Google's public datasets
    bigquery:
      project: bigquery-public-data
      dataset: usa_names
      table: usa_1910_current
      billingProject: my-project # required with this project, and only with it
```

- A report that already holds a data source of the name is not given it
  again; its fields are still checked. A component may also name a data
  source the report holds that the definition does not list.
- A field is listed for its `label`, its `type`, or both. `name` is the
  column's name in the table or the sheet. `label` is the name the report
  gives it, and from then on the only name the components know it by.
- `type` is one of `number`, `percent`, `duration`, `text`, `boolean`,
  `date`, `date_time`, `year`, `year_quarter`, `year_month`, `year_week`,
  `date_hour`, `date_hour_minute`, `quarter`, `month`, `week`, `month_day`,
  `weekday`, `day`, `hour`, `minute`, `country`, `region`, `city`,
  `postal_code`, `address`, `latitude_longitude`, `url`, `image`, or a
  currency's three-letter code (`JPY`, `USD`).
- **BigQuery columns keep to plain letters, digits and underscores.** Looker
  Studio reads no column named otherwise (a column named in Japanese, say):
  every chart on it draws an "invalid field name" error. Name the columns
  plainly in the table and give each its reader's name as `label`.
- In a sheet, text such as `2025年09月` is turned into a date when it is
  pasted or imported. Enter it as a formula, `="2025年09月"`, to keep it text.

## Filters

A filter is defined once for the report, and a component takes it by name.

```yaml
filters:
  - name: Online, large
    all: # every item must hold
      - { field: Channel, condition: equals, value: Online }
      - { field: Sales, condition: between, from: 1000, to: 5000 }
      - any: # one of these is enough
          - { field: Region, condition: in, values: [East, West] }
          - { field: Region, condition: is_null }
      - { field: Status, condition: equals, value: Cancelled, exclude: true }
```

`condition` is `equals`, `contains`, `starts_with`, `regexp_match`,
`regexp_contains`, `greater_or_equal`, `greater`, `less_or_equal`, `less`
(each with `value`), `in` (with `values`), `between` (with `from` and `to`)
or `is_null`. `exclude: true` keeps the rows the condition does not hold for.

## Components

Every component has these:

```yaml
- id: sales_by_month # required: lower case letters, digits, _; unique in its page
  type: column # required: see the table below
  rect: { x: 20, y: 80, width: 560, height: 300 } # required: multiples of 10
  reportLevel: true # optional: shown on every page, in this place
```

A component that shows data (a chart or a control) also takes:

```yaml
dataSource: orders # required: the name of a data source
filters: [Online, large] # the names of filters of the report
dateRange: { preset: last_28_days } # or { from: 2024-01-01, to: 2024-03-31 }
dateRangeDimension: Order date # the date the range applies to
comparisonDateRange: { preset: previous_year } # where the table below lists it
fieldEdits: [] # see "Fields as a chart shows them"
calculatedFields: [] # see "Fields as a chart shows them"
setup: {} # options of the chart's data, by family
style: {} # options of the chart's look, by family
```

`dateRange.preset` is one of `today`, `yesterday`,
`this_week_from_sunday`, `this_week_from_sunday_to_date`,
`this_week_from_monday`, `this_week_from_monday_to_date`, `this_month`,
`this_month_to_date`, `this_quarter`, `this_quarter_to_date`, `this_year`,
`this_year_to_date`, `last_7_days`, `last_14_days`, `last_28_days`,
`last_30_days`, `last_week_from_sunday`, `last_week_from_monday`,
`last_month`, `last_quarter`, `last_year`; a range of past days takes
`includeToday: true`. `comparisonDateRange.preset` is `previous_period` or
`previous_year`.

### Kinds and their fields

The kinds of one row are one chart to the editor and take the same keys. A
key marked `*` is required. A key in `[ ]` takes a list of field names; the
others take one field name. The last column names the fixture that sets
every option under `setup` and `style`.

| `type`                                                                                            | Fields                                                                                                       | Other keys                                                                                             | Fixture            |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | ------------------ |
| `table`, `table_with_bars`, `table_with_heatmap`                                                  | `[dimensions]*`, `[metrics]*`, `[optionalMetrics]`                                                           | `sort` (a list), `conditionalFormats`, `columnWidths` (`fit_to_data` or `even`), `comparisonDateRange` | `table.yaml`       |
| `scorecard`, `compact_scorecard`                                                                  | `metric*`, `[optionalMetrics]`, `sparklineDimension`, `comparisonMetric`                                     | `conditionalFormats`, `comparisonDateRange`                                                            | `scorecard.yaml`   |
| `scorecard_with_dimension`                                                                        | `dimension*`                                                                                                 | `sort`, `conditionalFormats`, `comparisonDateRange`                                                    | `scorecard.yaml`   |
| `column`, `stacked_column`, `percent_stacked_column`, `bar`, `stacked_bar`, `percent_stacked_bar` | `dimension*`, `[metrics]*`, `breakdownDimension`, `[drillDownDimensions]`, `[optionalMetrics]`               | `sort`, `secondarySort`, `conditionalFormats`                                                          | `bar.yaml`         |
| `time_series`, `sparkline`, `smoothed_time_series`                                                | `dimension*`, `[metrics]*`, `breakdownDimension`, `[drillDownDimensions]`, `[optionalMetrics]`               | `sort`, `comparisonDateRange`                                                                          | `time-series.yaml` |
| `area`, `stacked_area`, `percent_stacked_area`                                                    | `dimension*`, `[metrics]*`, `breakdownDimension`, `[drillDownDimensions]`, `[optionalMetrics]`               | `sort`                                                                                                 | `area.yaml`        |
| `pie`, `donut`                                                                                    | `dimension*`, `metric*`, `[drillDownDimensions]`, `[optionalMetrics]`                                        | `sort`                                                                                                 | `pie.yaml`         |
| `combo`, `stacked_combo`, `line`, `smoothed_line`, `boxplot`, `candlestick`                       | `dimension*`, `[metrics]*`, `breakdownDimension`, `[drillDownDimensions]`, `[optionalMetrics]`               | `sort`                                                                                                 | `combo.yaml`       |
| `scatter`, `bubble`                                                                               | `dimension*`, `metricX*`, `metricY*`, `metricSize`, `[drillDownDimensions]`                                  | `sort`, `comparisonDateRange`                                                                          | `scatter.yaml`     |
| `bullet`                                                                                          | `metric*`, `[optionalMetrics]`                                                                               | `comparisonDateRange`                                                                                  | `gauge.yaml`       |
| `gauge`, `gauge_with_range`                                                                       | `metric*`, `[optionalMetrics]`                                                                               | `ranges` (a list of numbers), `comparisonDateRange`                                                    | `gauge.yaml`       |
| `funnel_smooth`, `funnel_stepped`, `funnel_inverted`                                              | `dimension*`, `metric*`                                                                                      | `sort`                                                                                                 | `funnel.yaml`      |
| `waterfall`                                                                                       | `dimension*`, `metric*`, `[drillDownDimensions]`, `[optionalMetrics]`                                        | `sort`                                                                                                 | `waterfall.yaml`   |
| `histogram`                                                                                       | `dimension*`, `breakdownDimension`                                                                           |                                                                                                        | `histogram.yaml`   |
| `treemap`                                                                                         | `[dimensions]*`, `metric*`, `colorMetric`, `colorDimension`, `secondaryLabelMetric`, `[optionalMetrics]`     |                                                                                                        | `treemap.yaml`     |
| `sankey`                                                                                          | `[dimensions]*`, `weightMetric*`                                                                             |                                                                                                        | `sankey.yaml`      |
| `timeline`                                                                                        | `rowLabel*`, `startTime*`, `barLabel`, `endTime`, `duration`, `tooltip`                                      | `sort`                                                                                                 | `timeline.yaml`    |
| `pivot_table`, `pivot_table_with_bars`, `pivot_table_with_heatmap`                                | `[rowDimensions]*`, `[metrics]*`, `[columnDimensions]`, `[optionalMetrics]`                                  | `rowSort`, `columnSort`, `conditionalFormats`                                                          | `pivot-table.yaml` |
| `geo_chart`                                                                                       | `dimension*`, `metric*`, `[drillDownDimensions]`, `[optionalMetrics]`                                        |                                                                                                        | `geo-chart.yaml`   |
| `bubble_map`, `filled_map`, `heatmap_map`, `line_map`, `connection_map`, `composite_map`          | `location`, `[connectWith]`, `tooltip`, `mapColorDimension`, `sizeMetric`, `colorMetric`, `additionalMetric` | `sort`                                                                                                 | `google-map.yaml`  |
| `dropdown_list`, `fixed_list`                                                                     | `controlField*`, `metric`                                                                                    | `sort`                                                                                                 | `controls.yaml`    |
| `input_box`, `advanced_filter`, `slider`, `checkbox`                                              | `controlField*`                                                                                              |                                                                                                        | `controls.yaml`    |
| `dimension_control`                                                                               | `[dimensions]*`                                                                                              |                                                                                                        | `controls.yaml`    |
| `date_range_control`                                                                              | none, and no `dataSource`                                                                                    |                                                                                                        | `controls.yaml`    |
| `text`                                                                                            | `text*` (the text itself), no `dataSource`                                                                   |                                                                                                        | `text.yaml`        |
| `rectangle`, `circle`                                                                             | none, no `dataSource`                                                                                        |                                                                                                        | `shapes.yaml`      |
| `image`                                                                                           | `url*`, no `dataSource`                                                                                      |                                                                                                        | `image.yaml`       |

`sort` is `{ field: Sales, direction: descending }` (or `ascending`). A
table's `sort` is a list of them.

### Fields as a chart shows them

`fieldEdits` change a field where this one chart uses it; the data source's
field stays as it is. `calculatedFields` are fields this one chart works out
by a formula, named in its lists of fields like any other.

```yaml
metrics: [Sales, Margin rate]
fieldEdits:
  - field: Sales # the data source's name for it
    aggregation: average # sum | average | count | count_distinct | minimum | maximum | median | standard_deviation | variance
    dataType: JPY # number | percent | duration | a currency | date | year_month | …
    format: number_0 # default | number_0 | number_2 | percent_0 | percent_2 | financial_2
    name: Average sale # the name the chart shows it under
  - field: Order date
    dataType: year_month
calculatedFields:
  - name: Margin rate
    formula: SUM(Margin) / SUM(Sales)
    dataType: percent
```

A field takes `format` or `customFormat` (a pattern such as `#,##0.0`), not
both. `comparisonCalculation` and `runningCalculation` are listed in
`src/domain/field-edit-choice.ts`, with every value of the keys above. The
other keys of the chart go on naming the field by the data source's name,
not by `name`.

### Conditional formats

```yaml
conditionalFormats:
  - all:
      - { field: Achievement, condition: less, value: 0.9 }
    targetField: Achievement # left out: the editor's choice (a table's whole row)
    fontColor: "#b71c1c"
    backgroundColor: "#fce8e6" # one of the two colors at least
```

`condition` is `equals`, `not_equals`, `greater`, `greater_or_equal`,
`less`, `less_or_equal`, `contains`, `not_contains`, `starts_with`,
`regexp` (each with `value`), `empty` or `not_empty`. `all` nests `any` as a
filter does. A scorecard's rule leaves `field` out: it is about the one
value shown.

### Setup and style

`setup` holds the options of the editor's setup panel that are not fields
(totals, row limits, drill-down, a scorecard's comparison). `style` holds
the options of its style panel. Both are nested objects of options, every
one optional, and what they hold differs by family: the fixture named in the
table sets each of them once, with a comment where an option depends on
another. Three groups are shared by nearly every chart:

```yaml
style:
  title:
    show: true
    text: Sales by month
    fontSize: 14 # 8 9 10 11 12 14 16 18 20 24 28 30 32 36 40 44 48 60 72 84 96
    fontColor: "#202124"
    bold: true
    alignment: left
  background:
    color: "#ffffff"
    borderColor: "#dadce0"
    borderRadius: 8
    borderWeight: 1
    borderStyle: solid
    shadow: false
  chartHeader:
    visibility: hidden # the bar of buttons a viewer sees over a chart
```

Reference lines and bands of a chart with axes are under
`style.referenceLines` and `style.referenceBands`
(`fixtures/reference-lines.yaml`).

## A small whole example

```yaml
title: Monthly sales
canvas: { width: 1200, height: 700 }
dataSources:
  - name: m_sales
    bigquery: { project: my-project, dataset: mart, table: m_sales }
    fields:
      - { name: year_month, label: Month, type: year_month }
      - { name: channel, label: Channel }
      - { name: sales, label: Sales, type: JPY }
      - { name: target, label: Target, type: JPY }
pages:
  - name: Overview
    components:
      - id: heading
        type: text
        rect: { x: 20, y: 20, width: 600, height: 40 }
        text: Monthly sales
        style: { fontSize: 20, bold: true }
      - id: channel_filter
        type: dropdown_list
        rect: { x: 960, y: 20, width: 220, height: 40 }
        dataSource: m_sales
        controlField: Channel
      - id: total_sales
        type: scorecard
        rect: { x: 20, y: 80, width: 280, height: 120 }
        dataSource: m_sales
        metric: Sales
      - id: sales_by_month
        type: column
        rect: { x: 20, y: 220, width: 1160, height: 440 }
        dataSource: m_sales
        dimension: Month
        breakdownDimension: Channel
        metrics: [Sales]
        sort: { field: Month, direction: ascending }
        style:
          title: { show: true, text: Sales by month }
```
