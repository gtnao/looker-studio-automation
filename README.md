# looker-studio-automation

Build a Looker Studio dashboard from a YAML definition. The CLI compiles the
definition into one script; running that script in the console of the report's
editor draws the dashboard.

## Setup

```sh
pnpm install --frozen-lockfile
aqua install
aqua exec -- lefthook install
```

## Usage

```sh
pnpm dev build fixtures/table.yaml -o dashboard.js
```

Open the report in the editor, paste the contents of `dashboard.js` into the
DevTools console, and read the outcome from `lookerStudioAutomationReport`.

Without `--only`, the script builds the whole definition in an empty report.
With it, the script applies a part of the definition to a report that already
has pages; the option repeats, and the parts are applied in the definition's
order.

```sh
# The data sources the definition lists: each is added to the report, named
# and given its fields' types. One the report already holds is not added again.
pnpm dev build dashboard.yaml -o dashboard.js --only sources
# The report's settings: theme, canvas, view mode and value colors.
pnpm dev build dashboard.yaml -o dashboard.js --only settings
# One page, added after the report's last. A report that already has a page
# of that name is left as it is. A component of the page marked reportLevel
# is put on every page, so it should come with one page only.
pnpm dev build dashboard.yaml -o dashboard.js --only page:Sales
```

While it runs, the script shows in a corner of the page the step it is on,
how many steps are left, and what the step waits for. Every step is kept in
`lookerStudioAutomationSteps` with how long it took and what it waited for.
With `--log`, the script also writes each step to the console as it ends; a
step that fails, or takes more than three seconds, is written either way.

```sh
pnpm dev build dashboard.yaml -o dashboard.js --log
```

## Definition

A definition is one YAML file. `fixtures/` holds one for each kind of thing a
definition can say, with every option set, and is the reference for what is
supported.

```yaml
title: Sales report # the name the report goes by
theme: simple # one of the editor's ready-made themes
canvas: { width: 1200, height: 900 }
dataSources: # added to the report before anything is placed
  - name: lsa_orders # what the report calls it, and the components name
    bigquery: { project: my-project, dataset: mart, table: orders }
    fields: # the fields the report names or types otherwise than the connector
      - { name: Margin, type: percent }
      - { name: order_count, label: Orders } # the components name it Orders
  - name: lsa_targets
    sheets:
      url: https://docs.google.com/spreadsheets/d/…/edit
      worksheet: targets
filters: # the report's filters, which components take by name
  - name: Online only
    all:
      - { field: Channel, condition: equals, value: Online }
valueColors: # the color of each value of a dimension, across the report
  Online: "#1a73e8"
pages:
  - name: Sales
    components:
      - id: sales_by_category
        type: column
        rect: { x: 50, y: 50, width: 500, height: 300 }
        dataSource: lsa_orders
        dimension: Category
        metrics: [Sales]
        filters: [Online only]
        dateRange: { preset: last_28_days }
        style:
          referenceLines:
            - { label: Target, type: constant, value: 1000000 }
```

A component's `type` is a chart (49 kinds, `fixtures/table.yaml` to
`fixtures/google-map.yaml`), a control (`fixtures/controls.yaml`), a text
(`fixtures/text.yaml`), a shape (`fixtures/shapes.yaml`) or an image
(`fixtures/image.yaml`). Rects lie on a grid of 10 pixels.

A table's `columnWidths` is `fit_to_data` or `even`. A component marked
`reportLevel: true` is shown on every page
(`fixtures/report-level.yaml`), and a page's `groups` name the components the
editor moves as one (`fixtures/groups.yaml`). A chart's `calculatedFields` are
fields worked out by a formula, which its lists of fields name like any other
(`fixtures/field-edits.yaml`). `viewMode` sets what a viewer sees around the
pages (`fixtures/view-mode.yaml`). A page takes a `backgroundColor`, and a
`canvas` of its own where its size is not the report's.

Looker Studio reads no BigQuery column whose name holds other than plain
letters, digits and underscores: a chart on one draws an "invalid field name"
error. Such a table keeps plain column names, and the data source's `fields`
give each the `label` its readers know it by.

A data source a component names is one of the definition's `dataSources`, or
one already added to the report. A table of Google's public datasets is named
with `project: bigquery-public-data` and the `billingProject` its queries are
charged to. The BigQuery connector asks the account for its leave the first
time it is used, in a window a script cannot answer: add one table by hand
before the first build. The script changes the report it is run in and nothing
else.

## Dataset

`dataset/` holds the data the definitions under `fixtures/` are written
against. `python3 dataset/generate.py` writes it as CSV files and as one
workbook to import into Google Sheets.

## Guidelines

See [.claude/rules](.claude/rules).
